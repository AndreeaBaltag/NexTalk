use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::CookieJar;
use axum::extract::Multipart;

use crate::state::AppState;
use crate::utilities::file_handling::{UploadError};
use crate::utilities::{
    session::authorize_user, 
    file_handling::{ store_file }
};

use crate::auth::models::ApiResponse;

enum SoundType {Conversation, Group }

impl SoundType {
    fn transform_string(&self) -> &str {
        match self {
            SoundType::Conversation => "Conversation",
            SoundType::Group => "Group"
        }
    }
}

async fn update_notification_sound(state: AppState, jar: CookieJar, multipart: Multipart, sound_type: SoundType) -> (CookieJar, impl IntoResponse) {
        
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    const ALLOWED: [(&str, &str); 8] = [
        ("audio/mpeg", "mp3"), ("audio/mp3", "mp3"),        
        ("audio/wav", "wav"), ("audio/x-wav", "wav"),      
        ("audio/flac", "flac"), ("audio/x-flac", "flac"),   
        ("audio/ogg", "ogg"), ("application/ogg", "ogg")
    ];

    let destination = format!("FileSystem/user_files/{}/custom_notifications", user_id);

    match store_file(multipart,"audio", sound_type.transform_string(), &destination, 5*1024*1024, &ALLOWED).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Notification sound updated"))).into_response()),
        Err(UploadError::MissingField) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Missing file"))).into_response()),
        Err(UploadError::ReadFailed) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Failed to read file"))).into_response()),
        Err(UploadError::TooLarge) => (jar, (StatusCode::PAYLOAD_TOO_LARGE, Json(ApiResponse::error("File too large"))).into_response()),
        Err(UploadError::WriteFailed) => (jar, (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to store the file"))).into_response()),
        Err(UploadError::UnsupportedType) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Unsupported file type"))).into_response())
    }

}

pub async fn update_group_notification_sound(State(state): State<AppState>, jar: CookieJar, multipart: Multipart) -> (CookieJar, impl IntoResponse) {
    update_notification_sound(state, jar, multipart, SoundType::Group).await
}

pub async fn update_conversation_notification_sound(State(state): State<AppState>, jar: CookieJar, multipart: Multipart) -> (CookieJar, impl IntoResponse) {
    update_notification_sound(state, jar, multipart, SoundType::Conversation).await
}