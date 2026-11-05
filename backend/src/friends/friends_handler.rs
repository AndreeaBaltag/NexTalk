use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
};
use axum_extra::extract::cookie::CookieJar;
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64_STANDARD};

use crate::{auth::models::ApiResponse, user::repository::get_username_by_id};
use crate::friends::{
    models::{
        AnswerRequest, FriendRequest, FriendRequestResponse, FriendRequestStatus, FriendResponse,
    },
    repository::{
        create_friend_request, get_friend_requests as fetch_requests, get_relation,
        get_uid_by_username, modify_friend_request, reopen_rejected_request,
        block
    },
};
use crate::state::AppState;
use crate::utilities::{
    error_handling::handle_database_error, file_handling::get_file, session::authorize_user,
};

fn error_reply(jar: CookieJar, status: StatusCode, message: impl Into<String>) -> (CookieJar, Response) {
    (
        jar,
        (status, Json(ApiResponse::error(message))).into_response(),
    )
}

fn ok_reply(jar: CookieJar, message: impl Into<String>) -> (CookieJar, Response) {
    (
        jar,
        (StatusCode::OK, Json(ApiResponse::success(message))).into_response(),
    )
}

fn db_error_reply(jar: CookieJar, err: &sqlx::Error) -> (CookieJar, Response) {
    let (status, body) = handle_database_error(err);
    (jar, (status, body).into_response())
}

fn is_unique_violation(err: &sqlx::Error) -> bool {
    err.as_database_error()
        .is_some_and(|e| e.is_unique_violation())
}

pub async fn get_friends(State(state): State<AppState>,jar: CookieJar) -> (CookieJar, impl IntoResponse) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let friends_data = match crate::friends::repository::get_friends(&state.pool, &user_id).await {
        Ok(friends) => friends,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    const ALLOWED: [(&str, &str); 2] = [("image/jpeg", "jpg"), ("image/png", "png")];

    let mut results = Vec::with_capacity(friends_data.len());

    for friend in friends_data {
        let photo = match get_file(&friend.friend_id, "FileSystem/profile_photos", &ALLOWED).await {
            Ok((bytes, _)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => Some("".to_string()),
        };

        results.push(FriendResponse {
            username: friend.username,
            photo_base64: photo,
        });
    }

    (jar, (StatusCode::OK, Json(results)).into_response())
}

pub async fn get_friend_requests(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let requests = match fetch_requests(&state.pool, &user_id).await {
        Ok(req) => req,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    const ALLOWED: [(&str, &str); 2] = [("image/jpeg", "jpg"), ("image/png", "png")];

    let mut results = Vec::with_capacity(requests.len());

    for req in requests {
        let photo = match get_file(&req.sender_id, "FileSystem/profile_photos", &ALLOWED).await {
            Ok((bytes, _)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => None,
        };

        results.push(FriendRequestResponse {
            username: req.username,
            photo_base64: photo,
            status: req.status,
        });
    }

    (jar, (StatusCode::OK, Json(results)).into_response())
}

pub async fn send_friend_request(
State(state): State<AppState>, jar: CookieJar, Json(payload): Json<FriendRequest>) 
-> (CookieJar, Response) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let username = payload.username.trim();
    if username.is_empty() {
        return error_reply(jar, StatusCode::BAD_REQUEST, "Username is required");
    }

    let receiver_id = match get_uid_by_username(&state.pool, username, &user_id).await {
        Ok(Some(uid)) => uid,
        Ok(None) => return error_reply(jar, StatusCode::NOT_FOUND, "User not found"),
        Err(err) => return db_error_reply(jar, &err),
    };

    if receiver_id == user_id {
        return error_reply(
            jar,
            StatusCode::BAD_REQUEST,
            "You cannot send a friend request to yourself",
        );
    }

    let existing = match get_relation(&state.pool, &user_id, &receiver_id).await {
        Ok(row) => row,
        Err(err) => return db_error_reply(jar, &err),
    };

    // Ok(true) = the request is now pending, Ok(false) = it changed under us
    let outcome: Result<bool, sqlx::Error> = match existing {
        None => create_friend_request(&state.pool, &user_id, &receiver_id)
            .await
            .map(|_| true),

        Some(row) => {
            let i_sent_it = row.sender_id == user_id;
            let status = row.status.unwrap_or(FriendRequestStatus::Pending);

            match (status, i_sent_it) {
                (FriendRequestStatus::Accepted, _) => {
                    return error_reply(
                        jar,
                        StatusCode::CONFLICT,
                        format!("You are already friends with {}", username),
                    );
                }
                (FriendRequestStatus::Pending, true) | (FriendRequestStatus::Rejected, true) => {
                    return error_reply(jar, StatusCode::CONFLICT, "Friend request already sent");
                }
                (FriendRequestStatus::Pending, false) => {
                    return error_reply(
                        jar,
                        StatusCode::CONFLICT,
                        format!(
                            "{} already sent you a friend request - accept it instead",
                            username
                        ),
                    );
                }
                (FriendRequestStatus::Rejected, false) => {
                    reopen_rejected_request(&state.pool, &user_id, &receiver_id)
                        .await
                        .map(|rows| rows == 1)
                }
            }
        }
    };

    match outcome {
        Ok(true) => ok_reply(jar, format!("Friend request sent to {}", username)),
        Ok(false) => error_reply(
            jar,
            StatusCode::CONFLICT,
            "The request changed in the meantime, please try again",
        ),
        Err(err) if is_unique_violation(&err) => error_reply(
            jar,
            StatusCode::CONFLICT,
            "A friend request between you already exists",
        ),
        Err(err) => db_error_reply(jar, &err),
    }
}

/// PATCH /api/friends/requests/answer   { username, status: "accepted" | "rejected" }
pub async fn answer_friend_request(
    State(state): State<AppState>, jar: CookieJar, Json(payload): Json<AnswerRequest>) 
    -> (CookieJar, Response) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    if payload.status == FriendRequestStatus::Pending {
        return error_reply(
            jar,
            StatusCode::BAD_REQUEST,
            "Status must be 'accepted' or 'rejected'",
        );
    }

    let username = payload.username.trim();
    if username.is_empty() {
        return error_reply(jar, StatusCode::BAD_REQUEST, "Username is required");
    }

    let sender_id = match get_uid_by_username(&state.pool, username, &user_id).await {
        Ok(Some(uid)) => uid,
        Ok(None) => return error_reply(jar, StatusCode::NOT_FOUND, "User not found"),
        Err(err) => return db_error_reply(jar, &err),
    };

    if sender_id == user_id {
        return error_reply(
            jar,
            StatusCode::BAD_REQUEST,
            "You cannot answer your own request",
        );
    }

    match modify_friend_request(&state.pool, &sender_id, &user_id, &payload.status).await {
        Ok(0) => error_reply(
            jar,
            StatusCode::NOT_FOUND,
            "No pending friend request from this user",
        ),
        Ok(_) => ok_reply(jar, "Friend request answered"),
        Err(err) => db_error_reply(jar, &err),
    }
}

pub async fn delete_friend_request(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<FriendRequest>) 
-> (CookieJar, Response) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let username = payload.username.trim();
    if username.is_empty() {
        return error_reply(jar, StatusCode::BAD_REQUEST, "Username is required");
    }

    let receiver_id = match get_uid_by_username(&state.pool, username, &user_id).await {
        Ok(Some(uid)) => uid,
        Ok(None) => return error_reply(jar, StatusCode::NOT_FOUND, "User not found"),
        Err(err) => return db_error_reply(jar, &err),
    };

    match crate::friends::repository::delete_friend_request(&state.pool, &user_id, &receiver_id)
    .await{
        Ok(_) => ok_reply(jar, "Friend request cancelled"),
        Err(err) => db_error_reply(jar, &err),
    }
}

pub async fn delete_friend(
    State(state): State<AppState>,
    jar: CookieJar,
    Path(username): Path<String>,
) -> (CookieJar, impl IntoResponse) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let target_id = match get_uid_by_username(&state.pool, &username, &user_id).await {
        Ok(Some(uid)) => uid,
        Ok(None) => {
            return (
                jar,
                (
                    StatusCode::NOT_FOUND,
                    Json(ApiResponse::error(format!("User '{}' not found", username))),
                )
                    .into_response(),
            );
        }
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    if user_id == target_id {
        return (
            jar,
            (
                StatusCode::BAD_REQUEST,
                Json(ApiResponse::error(
                    "You cannot perform this action on yourself",
                )),
            )
                .into_response(),
        );
    }

    match crate::friends::repository::delete_friend_repo(&state.pool, &user_id, &target_id).await {
        Ok(0) => (
            jar,
            (
                StatusCode::NOT_FOUND,
                Json(ApiResponse::error(
                    "Friendship does not exist or is not accepted",
                )),
            )
                .into_response(),
        ),
        Ok(_) => (
            jar,
            (
                StatusCode::OK,
                Json(ApiResponse::success(format!(
                    "{} was removed from your friends",
                    username
                ))),
            )
                .into_response(),
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

pub async fn block_user(
    State(state): State<AppState>, 
    jar: CookieJar, 
    Json(payload): Json<FriendRequest>
) -> (CookieJar, Response) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let username = payload.username.trim();
    if username.is_empty() {
        return error_reply(jar, StatusCode::BAD_REQUEST, "Username is required");
    }

    let target_id = match get_uid_by_username(&state.pool, username, &user_id).await {
        Ok(Some(uid)) => uid,
        Ok(None) => return error_reply(jar, StatusCode::NOT_FOUND, "User not found"),
        Err(err) => return db_error_reply(jar, &err),
    };

    if user_id == target_id {
        return error_reply(jar, StatusCode::BAD_REQUEST, "Cannot block onself");
    }

    if let Err(err) = crate::friends::repository::delete_friend_repo(&state.pool, &user_id, &target_id).await {
        return db_error_reply(jar, &err);
    }
    
    if let Err(err) = crate::friends::repository::delete_friend_request(&state.pool, &user_id, &target_id).await {
        return db_error_reply(jar, &err);
    }
    if let Err(err) = crate::friends::repository::delete_friend_request(&state.pool, &target_id, &user_id).await {
        return db_error_reply(jar, &err);
    }

    match block(&state.pool, &user_id, &target_id).await {
        Ok(_) => ok_reply(jar, format!("{} blocked", username)),
        Err(err) if is_unique_violation(&err) => {
            error_reply(jar, StatusCode::CONFLICT, "Already blocked")
        }
        Err(err) => db_error_reply(jar, &err),
    }
}

pub async fn unblock_user(
    State(state): State<AppState>, 
    jar: CookieJar, 
    Json(payload): Json<FriendRequest>
) -> (CookieJar, Response) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let username = payload.username.trim();
    if username.is_empty() {
        return error_reply(jar, StatusCode::BAD_REQUEST, "Username is required");
    }

    let target_id = match get_uid_by_username(&state.pool, username, &user_id).await {
        Ok(Some(uid)) => uid,
        Ok(None) => return error_reply(jar, StatusCode::NOT_FOUND, "User not found"),
        Err(err) => return db_error_reply(jar, &err),
    };

    match crate::friends::repository::unblock(&state.pool, &user_id, &target_id).await {
        Ok(0) => error_reply(jar, StatusCode::NOT_FOUND, "User is not blocked"),
        Ok(_) => ok_reply(jar, format!("{} unblocked", username)),
        Err(err) => db_error_reply(jar, &err),
    }
}

pub async fn blocked_users(
    State(state): State<AppState>, 
    jar: CookieJar
) -> (CookieJar, Response) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response()),
    };

    let blocked = match crate::friends::repository::get_blocked_users(&state.pool, &user_id).await {
        Ok(users) => users,
        Err(err) => return db_error_reply(jar, &err),
    };

    const ALLOWED: [(&str, &str); 2] = [
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    let mut results = Vec::with_capacity(blocked.len());

    for user in blocked {
        let photo = match get_file(&user, "FileSystem/profile_photos", &ALLOWED).await {
            Ok((bytes, _)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => None, 
        };

        let username = match get_username_by_id(&state.pool, &user).await {
            Ok(Some(username)) => username,
            Ok(None) => continue,
            Err(err) => return db_error_reply(jar, &err),
        };

        results.push(FriendResponse {
            username,
            photo_base64: photo,
        });
    }

    (jar, (StatusCode::OK, Json(results)).into_response())
}