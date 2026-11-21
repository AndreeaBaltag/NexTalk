use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64_STANDARD};

use crate::auth::models::ApiResponse;
use crate::friends::{
    models::{AnswerRequest, FriendRequest, FriendRequestResponse, FriendResponse},
    repository::{create_friend_request, friendship_exists, get_friend_requests as fetch_requests, get_uid_by_username},
};
use crate::utilities::{error_handling::ApiError, file_handling::get_file, session::AuthUser};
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

pub async fn send_friend_request(
    State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let receiver_id = require_user_id(&state, &payload.username).await?;

    if friendship_exists(&state.pool, &receiver_id, &user.user_id).await? {
        return Err(ApiError::bad_request(format!(
            "{} had already sent you a friend request",
            payload.username
        )));
    }

    create_friend_request(&state.pool, &user.user_id, &receiver_id).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(format!("Friend request sent to {}", payload.username))),
    ))
}

pub async fn answer_friend_request(
    State(state): State<AppState>, user: AuthUser, Json(payload): Json<AnswerRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let sender_id = require_user_id(&state, &payload.username).await?;

    modify_friend_request(&state.pool, &sender_id, &user.user_id, &payload.status).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Friend request answered"))))
}

pub async fn delete_friend_request(
    State(state): State<AppState>, user: AuthUser, Json(payload): Json<FriendRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let receiver_id = require_user_id(&state, &payload.username).await?;

    crate::friends::repository::delete_friend_request(&state.pool, &user.user_id, &receiver_id).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Friend request deleted"))))
}
