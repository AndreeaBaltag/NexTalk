use axum::{Json, extract::State, http::StatusCode};
use axum_extra::extract::cookie::{Cookie, CookieJar, SameSite};

use time::Duration;
use uuid::Uuid;

use crate::auth::models::{ApiResponse, DeleteAccountRequest, LoginRequest, RegisterRequest};
use crate::auth::repository::{create_session, delete_acc, expire_session, get_password, get_user_by_email, insert_user};
use crate::state::AppState;
use crate::utilities::{
    cookie_jar::create_cookie,
    crypto::{hash_password_async, verify_password, verify_password_async},
    error_handling::{ApiError, RowsExt},
    session::authorize_user,
};

fn removal_cookie() -> Cookie<'static> {
    Cookie::build(("session_id", ""))
        .path("/")
        .secure(true)
        .http_only(true)
        .same_site(SameSite::None)
        .partitioned(true)
        .max_age(Duration::ZERO)
        .build()
}

pub async fn handle_login(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<LoginRequest>) -> Result<(StatusCode, CookieJar, Json<ApiResponse>), ApiError> {
    let row = get_user_by_email(&state.pool, &payload.email).await?;

    let (stored_hash, user_id) = match row {
        Some(r) => (r.password, Some(r.user_id)),
        None => ((*state.dummy_hash).clone(), None),
    };

    verify_password_async(&state.hash_permits, stored_hash, payload.password).await?;

    let user_id = user_id.ok_or_else(|| ApiError::unauthorized("Invalid credentials"))?;

    let session_id = Uuid::new_v4().to_string();

    create_session(&state.pool, &user_id, &session_id).await?;

    state.logged_users.lock().unwrap().insert(session_id.clone(), user_id);

    let jar = jar.add(create_cookie(session_id));

    Ok((StatusCode::OK, jar, Json(ApiResponse::success("Login successful"))))
}

pub async fn handle_register(
    State(state): State<AppState>, jar: CookieJar, Json(payload): Json<RegisterRequest>,
) -> Result<(StatusCode, CookieJar, Json<ApiResponse>), ApiError> {
    let user_id = Uuid::new_v4().to_string();
    let session_id = Uuid::new_v4().to_string();

    let password_hash: String = hash_password_async(&state.hash_permits, payload.password).await?;

    insert_user(&state.pool, &user_id, &password_hash, &payload.username, &payload.phone_number, &payload.email, &session_id).await?;

    state.logged_users.lock().unwrap().insert(session_id.clone(), user_id);

    let jar = jar.add(create_cookie(session_id));

    Ok((StatusCode::CREATED, jar, Json(ApiResponse::success("User registered successfully"))))
}

pub async fn handle_logout(State(state): State<AppState>, jar: CookieJar) -> Result<(StatusCode, CookieJar, Json<ApiResponse>), ApiError> {
    let (session_id, _) = authorize_user(&state, &jar)?;

    expire_session(&state.pool, &session_id).await?;
    state.logged_users.lock().unwrap().remove(&session_id);
    state.last_write.lock().unwrap().remove(&session_id);
    let jar = jar.remove(removal_cookie());

    Ok((StatusCode::OK, jar, Json(ApiResponse::success("Logged out successfully"))))
}

pub async fn delete_account(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<DeleteAccountRequest>) -> Result<(CookieJar, Json<ApiResponse>), ApiError> {
    let (session_id, user_id) = authorize_user(&state, &jar)?;

    let stored_hash = get_password(&state.pool, &user_id).await?.ok_or_else(|| ApiError::not_found("User not found"))?;

    verify_password(&stored_hash, &payload.password).map_err(|_| ApiError::new(StatusCode::FORBIDDEN, "Incorrect password"))?;

    delete_acc(&state.pool, &user_id).await?.or_not_found("User not found")?;

    state.logged_users.lock().unwrap().remove(&session_id);
    state.last_write.lock().unwrap().remove(&session_id);
    let jar = jar.remove(removal_cookie());

    Ok((jar, Json(ApiResponse::success("Account deleted successfully"))))
}
