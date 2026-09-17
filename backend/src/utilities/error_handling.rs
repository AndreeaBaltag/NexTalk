use axum::{http::StatusCode, Json};
use crate::auth::models::ApiResponse;

pub fn handle_database_error(err: &sqlx::Error) -> (StatusCode, Json<ApiResponse>) {
    eprintln!("Database error : {}", err);

    if let sqlx::Error::Database(db_err) = &err {
        if db_err.code().as_deref() == Some("23000") {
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
                Json(ApiResponse::error(format!("{} already taken", field)))
            )
        }
    }

    return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(ApiResponse::error("An error occured and the action couldn't be completed")),
    );
}

pub fn handle_hash_error(err: &argon2::password_hash::Error) -> (StatusCode, Json<ApiResponse>) {
    
    eprintln!("Password hashing error: {:?}", err);
    
    return (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(ApiResponse::error("Failed to process security credentials")),
    )
}

