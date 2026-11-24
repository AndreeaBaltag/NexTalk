use axum::{
    Json,
    extract::{State},
    http::StatusCode,
    response::IntoResponse,
};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64_STANDARD};

use crate::auth::models::ApiResponse;
use crate::friends::{
    models::{AnswerRequest, FriendRequest, FriendRequestResponse, FriendResponse},
    repository::{
        block, create_friend_request, delete_friend as delete_friend_query, friendship_exists, get_blocked_users, get_friend_requests as fetch_requests, get_uid_by_username,
        unblock,
    },
};
use crate::state::AppState;
use crate::utilities::{
    error_handling::{ApiError, RowsExt},
    file_handling::get_file,
    session::AuthUser,
};
use crate::{friends::repository::modify_friend_request, state::AppState};

const ALLOWED: [(&str, &str); 2] = [("image/jpeg", "jpg"), ("image/png", "png")];
const PHOTO_DIR: &str = "FileSystem/profile_photos";

async fn require_user_id(state: &AppState, username: &str) -> Result<String, ApiError> {
    get_uid_by_username(&state.pool, username)
        .await?
        .ok_or_else(|| ApiError::not_found(format!("User: {username} not found")))
}

pub async fn get_friends(State(state): State<AppState>, user: AuthUser) -> Result<impl IntoResponse, ApiError> {
    let friends_data = crate::friends::repository::get_friends(&state.pool, &user.user_id).await?;
    let mut results = Vec::with_capacity(friends_data.len());

    for friend in friends_data {
        let photo = match get_file(&friend.friend_id, PHOTO_DIR, &ALLOWED).await {
            Ok((bytes, _)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => Some("".to_string()),
        };

        results.push(FriendResponse {
            username: friend.username,
            photo_base64: photo,
        });
    }

    Ok((StatusCode::OK, Json(results)))
}

pub async fn get_friend_requests(State(state): State<AppState>, user: AuthUser) -> Result<impl IntoResponse, ApiError> {
    let requests = fetch_requests(&state.pool, &user.user_id).await?;
    let mut results = Vec::with_capacity(requests.len());

    for req in requests {
        let photo = match get_file(&req.sender_id, PHOTO_DIR, &ALLOWED).await {
            Ok((bytes, _)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => None,
        };

        results.push(FriendRequestResponse {
            username: req.username,
            photo_base64: photo,
            status: req.status,
        });
    }

    Ok((StatusCode::OK, Json(results)))
}

pub async fn send_friend_request(State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>) -> Result<impl IntoResponse, ApiError> {
    let receiver_id = require_user_id(&state, &payload.username).await?;

    if user.user_id == receiver_id {
        return Err(ApiError::bad_request("You cannot send yourself a friend request"));
    }

    if friendship_exists(&state.pool, &receiver_id, &user.user_id).await? {
        return Err(ApiError::bad_request(format!("{} had already sent you a friend request", payload.username)));
    }
}

    create_friend_request(&state.pool, &user.user_id, &receiver_id).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success(format!("Friend request sent to {}", payload.username)))))
}

pub async fn answer_friend_request(State(state): State<AppState>, user: AuthUser, Json(payload): Json<AnswerRequest>) -> Result<impl IntoResponse, ApiError> {
    let sender_id = require_user_id(&state, &payload.username).await?;

    modify_friend_request(&state.pool, &sender_id, &user.user_id, &payload.status).await?
        .or_not_found("Friend request not found")?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Friend request answered"))))
}

pub async fn delete_friend_request(State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>) -> Result<impl IntoResponse, ApiError> {
    let receiver_id = require_user_id(&state, &payload.username).await?;

    crate::friends::repository::delete_friend_request(&state.pool, &user.user_id, &receiver_id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::success("Friend request deleted"))))
}

pub async fn delete_friend(State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>) -> Result<impl IntoResponse, ApiError> {
    let username = payload.username.trim();
    if username.is_empty() {
        return Err(ApiError::bad_request("Username cannot be empty"));
    }

    let friend_id = require_user_id(&state, username).await?;

    delete_friend_query(&state.pool, &user.user_id, &friend_id).await?.or_not_found("Friend not found")?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Friend removed"))))
}

pub async fn block_user(State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>) -> Result<impl IntoResponse, ApiError> {
    let username = payload.username.trim();

    let target_id = require_user_id(&state, username).await?;

    if target_id == user.user_id {
        return Err(ApiError::bad_request("You cannot block yourself"));
    }

    block(&state.pool, &user.user_id, &target_id).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("User blocked"))))
}

pub async fn unblock_user(State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>) -> Result<impl IntoResponse, ApiError> {
    let username = payload.username.trim();

    let target_id = require_user_id(&state, username).await?;

    if target_id == user.user_id {
        return Err(ApiError::bad_request("You cannot unblock yourself"));
    }

    unblock(&state.pool, &user.user_id, &target_id).await?.or_not_found("User is not blocked")?;

    Ok((StatusCode::OK, Json(ApiResponse::success("User unblocked"))))
}

pub async fn blocked_users(State(state): State<AppState>, user: AuthUser) -> Result<impl IntoResponse, ApiError> {
    let blocked = get_blocked_users(&state.pool, &user.user_id).await?;
    let mut results = Vec::with_capacity(blocked.len());

    for entry in blocked {
        let photo = match get_file(&entry.blocked_id, PHOTO_DIR, &ALLOWED).await {
            Ok((bytes, _)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => Some("".to_string()),
        };

        results.push(FriendResponse {
            username: entry.username,
            photo_base64: photo,
        });
    }

    Ok(Json(results))
}
