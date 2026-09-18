use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::CookieJar;

use crate::state::AppState;
use crate::user::models::GlobalUserInfo;
use crate::user::repository::get_user_data;
use crate::utilities::cookie_jar::extract_cookie;
use crate::auth::models::ApiResponse;
use crate::utilities::error_handling::handle_database_error;

pub async fn get_user_context(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not authenticated"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
    };

    let profile = match get_user_data(&state.pool, &user_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    let user_info = GlobalUserInfo {
         username: profile.username, 
         preferences: profile.preferences,
         description: profile.description,
         phone_number: profile.phone_number
        };

    return (jar, (StatusCode::OK, Json(user_info)).into_response());
}