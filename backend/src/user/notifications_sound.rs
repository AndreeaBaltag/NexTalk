use axum::extract::Multipart;
use axum::{Json, http::StatusCode, response::IntoResponse};

use crate::utilities::{error_handling::ApiError, file_handling::store_file, session::AuthUser};

use crate::auth::models::ApiResponse;

const ALLOWED: [(&str, &str); 8] = [
    ("audio/mpeg", "mp3"),
    ("audio/mp3", "mp3"),
    ("audio/wav", "wav"),
    ("audio/x-wav", "wav"),
    ("audio/flac", "flac"),
    ("audio/x-flac", "flac"),
    ("audio/ogg", "ogg"),
    ("application/ogg", "ogg"),
];

enum SoundType {
    Conversation,
    Group,
}

impl SoundType {
    fn transform_string(&self) -> &str {
        match self {
            SoundType::Conversation => "Conversation",
            SoundType::Group => "Group",
        }
    }
}

async fn update_notification_sound(user: AuthUser, multipart: Multipart, sound_type: SoundType) -> Result<impl IntoResponse, ApiError> {
    let destination = format!("FileSystem/user_files/{}/custom_notifications", user.user_id);

    store_file(
        multipart,
        "audio",
        sound_type.transform_string(),
        &destination,
        5 * 1024 * 1024,
        &ALLOWED,
    )
    .await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Notification sound updated"))))
}

pub async fn update_group_notification_sound(user: AuthUser, multipart: Multipart) -> Result<impl IntoResponse, ApiError> {
    update_notification_sound(user, multipart, SoundType::Group).await
}

pub async fn update_conversation_notification_sound(user: AuthUser, multipart: Multipart) -> Result<impl IntoResponse, ApiError> {
    update_notification_sound(user, multipart, SoundType::Conversation).await
}
