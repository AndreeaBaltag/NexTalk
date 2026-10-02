use crate::{
    auth::models::ApiResponse,
    utilities::file_handling::{FetchFileError, UploadError},
};
use axum::{Json, http::StatusCode};

pub fn handle_database_error(err: &sqlx::Error) -> (StatusCode, Json<ApiResponse>) {
    eprintln!("Database error : {}", err);

    if let sqlx::Error::Database(db_err) = &err {
        match db_err.code().as_deref() {
            Some("23000") => {
                let msg = db_err.message();
                let field = if msg.contains("username") {
                    "username"
                } else if msg.contains("email") {
                    "email"
                } else {
                    "field"
                };

                return (
                    StatusCode::CONFLICT,
                    Json(ApiResponse::error(format!("{} already taken", field))),
                );
            },
            _ => ()
        }
    }

    return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(ApiResponse::error(
            "An error occured and the action couldn't be completed",
        )),
    );
}

pub fn handle_hash_error(err: &argon2::password_hash::Error) -> (StatusCode, Json<ApiResponse>) {
    eprintln!("Password hashing error: {:?}", err);

    return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(ApiResponse::error("Failed to process security credentials")),
    );
}

pub fn map_upload_error(err: UploadError) -> (StatusCode, Json<ApiResponse>) {
    match err {
        UploadError::MissingField => (
            StatusCode::BAD_REQUEST,
            Json(ApiResponse::error("Missing file")),
        ),
        UploadError::ReadFailed => (
            StatusCode::BAD_REQUEST,
            Json(ApiResponse::error("Failed to read file")),
        ),
        UploadError::TooLarge => (
            StatusCode::PAYLOAD_TOO_LARGE,
            Json(ApiResponse::error("File too large")),
        ),
        UploadError::WriteFailed => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(ApiResponse::error("Failed to store the file")),
        ),
        UploadError::UnsupportedType => (
            StatusCode::BAD_REQUEST,
            Json(ApiResponse::error("Unsupported file type")),
        ),
    }
}

pub fn map_fetch_error(err: FetchFileError) -> (StatusCode, Json<ApiResponse>) {
    match err {
        FetchFileError::NotFound => (
            StatusCode::NOT_FOUND,
            Json(ApiResponse::error("File not found")),
        ),
        FetchFileError::ReadFailed => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(ApiResponse::error("Failed to read file")),
        ),
    }
}
