use crate::{
    auth::models::ApiResponse,
    utilities::file_handling::{FetchFileError, UploadError},
};
use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use sqlx::error::ErrorKind;

#[derive(Debug)]
pub struct ApiError {
    pub status: StatusCode,
    pub message: String,
}

impl ApiError {
    pub fn new(status: StatusCode, message: impl Into<String>) -> Self {
        Self {
            status,
            message: message.into(),
        }
    }
    pub fn bad_request(message: impl Into<String>) -> Self {
        Self::new(StatusCode::BAD_REQUEST, message)
    }
    pub fn not_found(message: impl Into<String>) -> Self {
        Self::new(StatusCode::NOT_FOUND, message)
    }
    pub fn conflict(message: impl Into<String>) -> Self {
        Self::new(StatusCode::CONFLICT, message)
    }
    pub fn internal() -> Self {
        Self::new(
            StatusCode::INTERNAL_SERVER_ERROR,
            "An error occurred and the action couldn't be completed",
        )
    }

    pub fn unauthorized(message: impl Into<String>) -> Self {
        Self::new(StatusCode::UNAUTHORIZED, message)
    }

    pub fn message_for(mut self, status: StatusCode, message: impl Into<String>) -> Self {
        if self.status == status {
            self.message = message.into();
        }
        self
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.status, Json(ApiResponse::error(self.message))).into_response()
    }
}

pub trait RowsExt {
    fn or_not_found(self, msg: &'static str) -> Result<u64, ApiError>;
}

impl RowsExt for u64 {
    fn or_not_found(self, msg: &'static str) -> Result<u64, ApiError> {
        if self == 0 { Err(ApiError::not_found(msg)) } else { Ok(self) }
    }
}

pub trait BoolExt {
    fn or_bad_request(self, msg: impl Into<String>) -> Result<(), ApiError>;
    fn or_not_found(self, msg: impl Into<String>) -> Result<(), ApiError>;
}

impl BoolExt for bool {
    fn or_bad_request(self, msg: impl Into<String>) -> Result<(), ApiError> {
        if self { Ok(()) } else { Err(ApiError::bad_request(msg)) }
    }
    fn or_not_found(self, msg: impl Into<String>) -> Result<(), ApiError> {
        if self { Ok(()) } else { Err(ApiError::not_found(msg)) }
    }
}

fn conflict_field(message: &str) -> &'static str {
    if message.contains("username") {
        "Username"
    } else if message.contains("email") {
        "Email"
    } else if message.contains("phone") {
        "Phone number"
    } else {
        "Resource"
    }
}

impl From<sqlx::Error> for ApiError {
    fn from(err: sqlx::Error) -> Self {
        eprintln!("Database error: {err:?}");

        match &err {
            sqlx::Error::RowNotFound => Self::not_found("Resource not found"),

            sqlx::Error::Database(db_err) => match db_err.kind() {
                ErrorKind::UniqueViolation => Self::conflict(format!("{} already taken", conflict_field(db_err.message()))),
                ErrorKind::ForeignKeyViolation => Self::conflict("Referenced resource does not exist or is still in use"),
                ErrorKind::NotNullViolation | ErrorKind::CheckViolation => {
                    Self::new(StatusCode::UNPROCESSABLE_ENTITY, "Invalid or missing data")
                }
                _ => Self::internal(),
            },

            sqlx::Error::PoolTimedOut | sqlx::Error::PoolClosed | sqlx::Error::Io(_) | sqlx::Error::Tls(_) | sqlx::Error::WorkerCrashed => {
                Self::new(StatusCode::SERVICE_UNAVAILABLE, "Service temporarily unavailable, please try again")
            }

            _ => Self::internal(),
        }
    }
}

impl From<argon2::password_hash::Error> for ApiError {
    fn from(err: argon2::password_hash::Error) -> Self {
        match err {
            argon2::password_hash::Error::Password => Self::unauthorized("Invalid credentials"),
            other => {
                eprintln!("Password hashing error: {other:?}");
                Self::new(StatusCode::INTERNAL_SERVER_ERROR, "Failed to process security credentials")
            }
        }
    }
}

impl From<UploadError> for ApiError {
    fn from(err: UploadError) -> Self {
        match err {
            UploadError::MissingField => Self::bad_request("Missing file"),
            UploadError::ReadFailed => Self::bad_request("Failed to read file"),
            UploadError::TooLarge => Self::new(StatusCode::PAYLOAD_TOO_LARGE, "File too large"),
            UploadError::WriteFailed => Self::new(StatusCode::INTERNAL_SERVER_ERROR, "Failed to store the file"),
            UploadError::UnsupportedType => Self::bad_request("Unsupported file type"),
        }
    }
}

impl From<FetchFileError> for ApiError {
    fn from(err: FetchFileError) -> Self {
        match err {
            FetchFileError::NotFound => Self::not_found("File not found"),
            FetchFileError::ReadFailed => Self::new(StatusCode::INTERNAL_SERVER_ERROR, "Failed to read file"),
        }
    }
}
