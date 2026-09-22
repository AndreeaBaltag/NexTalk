use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::CookieJar;
use axum::extract::{Multipart, Query};

use crate::state::AppState;
use crate::utilities::{
    file_handling::{ UploadError, store_file },
    session::authorize_user, 
    error_handling::handle_database_error
};
use crate::user::repository::verify_chat_membership;
use crate::auth::models::ApiResponse;
use crate::user::models::UpdateChatBackground;


pub async fn update_chat_background(State(state): State<AppState>, Query(params): Query<UpdateChatBackground>, jar: CookieJar, multipart: Multipart) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let _is_member = match verify_chat_membership(&state.pool, &user_id, &params.chat_id).await {
        Ok(false) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("Chat not found or access denied"))).into_response()),
        Ok(true) => true,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    let destination = format!("FileSystem/user_files/{}/custom_backgrounds", user_id);

    const ALLOWED: [(&str, &str); 2] =[
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    match store_file(multipart,"photo", &params.chat_id, &destination, 5*1024*1024, &ALLOWED).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Background photo updated"))).into_response()),
        Err(UploadError::MissingField) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Missing file"))).into_response()),
        Err(UploadError::ReadFailed) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Failed to read file"))).into_response()),
        Err(UploadError::TooLarge) => (jar, (StatusCode::PAYLOAD_TOO_LARGE, Json(ApiResponse::error("File too large"))).into_response()),
        Err(UploadError::WriteFailed) => (jar, (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to store the file"))).into_response()),
        Err(UploadError::UnsupportedType) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Unsupported file type"))).into_response())
    }

}