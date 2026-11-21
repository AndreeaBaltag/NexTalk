use crate::auth::models::ApiResponse;
use crate::utilities::{
    error_handling::ApiError,
    file_handling::{get_file, store_file, PHOTO_DIR, ALLOWED_IMAGE_TYPES},
    session::AuthUser,
};
use axum::extract::Multipart;
use axum::{
    Json,
    http::{StatusCode, header},
    response::IntoResponse,
};

pub async fn set_profile_photo(user: AuthUser, multipart: Multipart) -> Result<impl IntoResponse, ApiError> {
    store_file(multipart, "photo", &user.user_id, PHOTO_DIR, 5 * 1024 * 1024, &ALLOWED_IMAGE_TYPES).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Profile photo updated"))))
}

pub async fn get_profile_photo(user: AuthUser) -> Result<impl IntoResponse, ApiError> {
    let (bytes, content_type) = get_file(&user.user_id, PHOTO_DIR, &ALLOWED_IMAGE_TYPES).await?;

    Ok(([(header::CONTENT_TYPE, content_type)], bytes))
}
