use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
    response::IntoResponse,
};

use crate::auth::models::ApiResponse;
use crate::chat::{
    models::ChatSettings,
    repository::{get_chat_settings, set_chat_settings},
};
use crate::state::AppState;
use crate::utilities::{error_handling::ApiError, session::AuthUser};

pub async fn change_chat_settings(
    State(state): State<AppState>, Path(chat_id): Path<String>, user: AuthUser, Json(payload): Json<ChatSettings>,
) -> Result<impl IntoResponse, ApiError> {
    let (Some(chat_theme), Some(custom_colors)) = (payload.chat_theme, payload.custom_colors) else {
        return Err(ApiError::bad_request("Missing chat theme and custom colors fields"));
    };

    set_chat_settings(&state.pool, &user.user_id, &chat_id, &chat_theme, &custom_colors)
        .await?
        .then_some(())
        .ok_or_else(|| ApiError::not_found("Chat not found of access denied"))?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Chat settings updated successfully"))))
}

pub async fn fetch_chat_settings(
    State(state): State<AppState>, Path(chat_id): Path<String>, user: AuthUser,
) -> Result<impl IntoResponse, ApiError> {
    let settings = get_chat_settings(&state.pool, &user.user_id, &chat_id)
        .await?
        .ok_or_else(|| ApiError::not_found("Chat not found or access denied"))?;

    Ok((StatusCode::OK, Json(settings)))
}
