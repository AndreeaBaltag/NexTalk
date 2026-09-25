use axum::{Json, extract::State, http::StatusCode};
use axum_extra::extract::cookie::CookieJar;
use crate::utilities::session;
use crate::utilities::{
    cookie_jar::extract_cookie,
    common_queries::get_sessions
};
use crate::auth::models::ApiResponse;
use crate::state::AppState;

pub fn authorize_user(state: &AppState, jar: &CookieJar) -> Result<(String, String), (StatusCode, Json<ApiResponse>)> {
    let Some(session_id) = extract_cookie(&jar) else {
         return Err((StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))));
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return Err((StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))));
    };

    return Ok((session_id, user_id));
}


pub async fn populate_logged_users_map(state: &AppState) {
    let sessions = match get_sessions(&state.pool).await {
        Ok(sessions) => sessions,
        Err(err) => {
            eprintln!("Database error: {}", err);
            return;
        }
    };

    for session in sessions {
        state.logged_users.lock().unwrap().insert(session.session_id, session.user_id);
    }
}