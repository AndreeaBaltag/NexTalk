use axum::{Json, extract::State, http::StatusCode};
use axum_extra::extract::cookie::CookieJar;
use crate::utilities::cookie_jar::extract_cookie;
use crate::auth::models::ApiResponse;
use crate::state::AppState;

pub async fn authorize_user(state: &AppState, jar: &CookieJar) -> Result<(String, String), (StatusCode, Json<ApiResponse>)> {
    let Some(session_id) = extract_cookie(&jar) else {
         return Err((StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))));
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return Err((StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))));
    };

    return Ok((session_id, user_id));
}