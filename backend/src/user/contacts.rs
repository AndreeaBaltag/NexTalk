use axum::{
    Json,
    extract::{Query, State},
    http::StatusCode,
    response::IntoResponse,
};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64_STANDARD};

use crate::{
    state::AppState,
    user::{
        models::{SearchUsersRequest, SearchUsersResponse},
        repository::search_users_by_name,
    },
    utilities::{error_handling::ApiError, file_handling::get_file, session::AuthUser},
};

const ALLOWED: [(&str, &str); 2] = [("image/jpeg", "jpg"), ("image/png", "png")];
const PHOTO_DIR: &str = "FileSystem/profile_photos";

pub async fn search_users(
    State(state): State<AppState>, Query(params): Query<SearchUsersRequest>, user: AuthUser,
) -> Result<impl IntoResponse, ApiError> {
    let found_users = search_users_by_name(&state.pool, &user.user_id, &params.username).await?;

    if found_users.is_empty() {
        return Err(ApiError::not_found("Users not found"));
    }

    let mut results = Vec::with_capacity(found_users.len());

    for user in found_users {
        let photo = match get_file(&user.user_id, PHOTO_DIR, &ALLOWED).await {
            Ok((bytes, _content_type)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => None,
        };

        results.push(SearchUsersResponse {
            username: user.username,
            photo_base64: photo,
            friend_request_status: user.friend_request_status,
        });
    }

    Ok((StatusCode::OK, Json(results)))
}
