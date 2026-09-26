use axum::{Json, extract::State, http::StatusCode};
use axum_extra::extract::cookie::{Cookie, CookieJar, SameSite};

use uuid::Uuid;

use crate::auth::models::{ApiResponse, LoginRequest, RegisterRequest, DeleteAccountRequest};
use crate::auth::repository::{create_session, expire_session, get_user_by_email, insert_user, get_password, delete_acc};
use crate::state::AppState;
use crate::utilities::cookie_jar::{create_cookie, extract_cookie};
use crate::utilities::crypto::{hash_password, verify_password};
use crate::utilities::error_handling::{handle_database_error, handle_hash_error};

pub async fn handle_login(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<LoginRequest>) -> (StatusCode, CookieJar, Json<ApiResponse>) {

    let result = get_user_by_email(&state.pool, &payload.email).await;

    let row = match result {
        Ok(Some(row)) => row,
        Ok(None) => return (StatusCode::UNAUTHORIZED, jar, Json(ApiResponse::error("user does not exist"))),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (status, jar, body);
        }
    };

    if verify_password(&row.password, &payload.password).is_err() {
        return (StatusCode::UNAUTHORIZED, jar, Json(ApiResponse::error("incorrect password")));
    }

    let session_id = Uuid::new_v4().to_string();

    let result = create_session(&state.pool, &row.user_id, &session_id).await;

    if let Err(err) = result {
        let (status, body) = handle_database_error(&err);
        return (status, jar, body);
    }

    let cookie = create_cookie(session_id.clone());
    let jar = jar.add(cookie);

    state.logged_users.lock().unwrap().insert(session_id.clone(), row.user_id.clone());

    return (StatusCode::OK, jar, Json(ApiResponse::success("login successful")));
}

pub async fn handle_register(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<RegisterRequest>) -> (StatusCode, CookieJar, Json<ApiResponse>) {
    
    let user_id = Uuid::new_v4().to_string();
    let session_id = Uuid::new_v4().to_string();

    let password_hash: String = match hash_password(&payload.password) {
        Ok(hash) => hash,
        Err(err) => {
            let (status, body) = handle_hash_error(&err);
            return (status, jar, body);
        }
    };


    let result = insert_user(&state.pool, &user_id, &password_hash, &payload.username, &payload.phone_number, &payload.email, &session_id).await;

    if let Err(err) = result {
        let (status, body) = handle_database_error(&err);
         return (status, jar, body);
    }

    let cookie = create_cookie(session_id.clone());
    let jar = jar.add(cookie);

    state.logged_users.lock().unwrap().insert(session_id.clone(), user_id.clone());

    return (
        StatusCode::CREATED, jar,
        Json(ApiResponse::success("user registered successfully")),
    );
}

pub async fn handle_logout(State(state): State<AppState>, jar: CookieJar) -> (StatusCode, CookieJar, Json<ApiResponse>) {
    if let Some(session_id) = extract_cookie(&jar) {
        let _ = expire_session(&state.pool, &session_id).await;
        state.logged_users.lock().unwrap().remove(&session_id);
    }

    let removal_cookie = Cookie::build(("session_id", ""))
        .path("/")
        .secure(true)
        .http_only(true)
        .same_site(SameSite::None)
        .partitioned(true) 
        .build();

    let jar = jar.remove(removal_cookie);

    (
        StatusCode::OK,
        jar,
        Json(ApiResponse::success("Logged out successfully")),
    )
}

pub async fn delete_account (State(state): State<AppState>, jar: CookieJar, Json(payload): Json<DeleteAccountRequest>,) 
-> (StatusCode, CookieJar, Json<ApiResponse>) {

    let Some(session_id) = extract_cookie(&jar) else {
        return (StatusCode::UNAUTHORIZED, jar, Json(ApiResponse::error("Not logged in")));
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (StatusCode::UNAUTHORIZED, jar, Json(ApiResponse::error("Session not found")));
    };

    let stored_hash = match get_password(&state.pool, &user_id).await {
        Ok(Some(hash)) => hash,
        Ok(None) => return (StatusCode::NOT_FOUND, jar, Json(ApiResponse::error("User not found"))),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (status, jar, body);
        }
    };

    if verify_password(&stored_hash, &payload.password).is_err() {
        return (StatusCode::BAD_REQUEST, jar, Json(ApiResponse::error("Incorrect password")));
    }

    match delete_acc(&state.pool, &user_id).await {
        Ok(0) => (StatusCode::NOT_FOUND, jar, Json(ApiResponse::error("User not found"))),
        Ok(_) => (StatusCode::OK, jar, Json(ApiResponse::success("Account deleted successfully"))),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (status, jar, body);
        }
    }
}