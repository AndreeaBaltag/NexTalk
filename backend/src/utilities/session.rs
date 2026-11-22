use std::time::{Duration, Instant};

use crate::state::AppState;
use crate::utilities::{
    common_queries::{get_sessions, touch_session},
    cookie_jar::extract_cookie,
    error_handling::ApiError,
};
use axum::{
    extract::FromRequestParts,
    http::{StatusCode, request::Parts},
};
use axum_extra::extract::cookie::CookieJar;

const LAST_ACTIVE_THROTTLE: Duration = Duration::from_secs(60);

pub struct AuthUser {
    pub session_id: String,
    pub user_id: String,
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &AppState) -> Result<Self, Self::Rejection> {
        let jar = CookieJar::from_headers(&parts.headers);
        let (session_id, user_id) = authorize_user(state, &jar)?;

        let should_write = {
            let mut last_write = state.last_write.lock().unwrap();
            match last_write.get(&session_id) {
                Some(t) if t.elapsed() < LAST_ACTIVE_THROTTLE => false,
                _ => {
                    last_write.insert(session_id.clone(), Instant::now());
                    true
                }
            }
        };

        if should_write {
            let pool = state.pool.clone();
            let sid = session_id.clone();

            tokio::spawn(async move {
                let _ = touch_session(&pool, &sid).await;
            });
        }

        Ok(AuthUser { session_id, user_id })
    }
}

pub fn authorize_user(state: &AppState, jar: &CookieJar) -> Result<(String, String), ApiError> {
    let session_id = extract_cookie(jar).ok_or_else(|| ApiError::new(StatusCode::UNAUTHORIZED, "Not logged in"))?;

    let user_id = state
        .logged_users
        .lock()
        .unwrap()
        .get(&session_id)
        .cloned()
        .ok_or_else(|| ApiError::new(StatusCode::UNAUTHORIZED, "Session not found"))?;

    Ok((session_id, user_id))
}

pub async fn populate_logged_users_map(state: &AppState) {
    let sessions = match get_sessions(&state.pool).await {
        Ok(sessions) => sessions,
        Err(err) => {
            eprintln!("Database error: {}", err);
            return;
        }
    };

    let mut users = state.logged_users.lock().unwrap();
    for session in sessions {
        users.insert(session.session_id, session.user_id);
    }
}
