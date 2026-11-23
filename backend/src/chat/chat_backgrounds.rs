use axum::extract::{Multipart, Query, State};
use axum::{
    Json,
    http::{StatusCode, header},
    response::IntoResponse,
};

use crate::auth::models::ApiResponse;
use crate::state::AppState;
use crate::utilities::{
    error_handling::ApiError,
    file_handling::{get_file, store_file, ALLOWED_IMAGE_TYPES},
    session::AuthUser,
};

use crate::chat::{models::ChatBackgroundRequest, repository::verify_chat_membership};


async fn require_chat_member(state: &AppState, user_id: &str, chat_id: &str) -> Result<(), ApiError> {
    if verify_chat_membership(&state.pool, user_id, chat_id).await? {
        Ok(())
    } else {
        Err(ApiError::not_found("Chat not found or access denied"))
    }
}

pub async fn update_chat_background(
    State(state): State<AppState>, Query(params): Query<ChatBackgroundRequest>, user: AuthUser, multipart: Multipart,
) -> Result<impl IntoResponse, ApiError> {
    require_chat_member(&state, &user.user_id, &params.chat_id).await?;

    let destination = format!("FileSystem/user_files/{}/custom_backgrounds", &user.user_id);

    store_file(multipart, "photo", &params.chat_id, &destination, 5 * 1024 * 1024, &ALLOWED_IMAGE_TYPES).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("background photo updated"))))
}

pub async fn get_chat_background(
    Query(params): Query<ChatBackgroundRequest>, State(state): State<AppState>, user: AuthUser,
) -> Result<impl IntoResponse, ApiError> {
    require_chat_member(&state, &user.user_id, &params.chat_id).await?;

    let destination = format!("FileSystem/user_files/{}/custom_backgrounds", user.user_id);

    let (bytes, content_type) = get_file(&user.user_id, &destination, &ALLOWED_IMAGE_TYPES).await?;

    Ok(([(header::CONTENT_TYPE, content_type)], bytes))
}
