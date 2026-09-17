use axum::{Json, extract::State, http::StatusCode};
use axum_extra::extract::cookie::{Cookie, CookieJar};

use uuid::Uuid;

use crate::auth::models::{ApiResponse, LoginRequest, RegisterRequest};
use crate::auth::repository::{create_session, expire_session, get_user_by_email, insert_user};
use crate::state::AppState;
use crate::utilities::cookie_jar::{create_cookie, extract_cookie};
use crate::utilities::crypto::{hash_password, verify_password};
use crate::utilities::error_handling::{handle_database_error, handle_hash_error};

pub async fn handle_login(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<LoginRequest>) -> (StatusCode, CookieJar, Json<ApiResponse>) {

    let result = get_user_by_email(&state.pool, &payload.email).await;

    let row = match result {
        Ok(row) => row,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (status, jar, body);
        }
    };

    if row.is_none() {
        return (StatusCode::UNAUTHORIZED, jar, Json(ApiResponse::error("user does not exist")));
    }

    let row = row.unwrap();

    if verify_password(&row.password, &payload.password).is_err() {
        return (StatusCode::UNAUTHORIZED, jar, Json(ApiResponse::error("incorrect password")));
    }

    let session_id = Uuid::new_v4().to_string();
    let cookie = create_cookie(session_id.clone());
    let jar = jar.add(cookie);

    let result = create_session(&state.pool, &row.user_id, &session_id).await;


    if let Err(err) = result {
        let (status, body) = handle_database_error(&err);
        return (status, jar, body);
    }


    state.logged_users.lock().unwrap().insert(session_id.clone(), row.user_id.clone());

    return (StatusCode::OK, jar, Json(ApiResponse::success("login successful")));
}

pub async fn handle_register(State(state): State<AppState>, Json(payload): Json<RegisterRequest>) -> (StatusCode, Json<ApiResponse>) {
    
    let user_id = Uuid::new_v4().to_string();
    let password_hash: String = match hash_password(&payload.password) {
        Ok(hash) => hash,
        Err(err) => return handle_hash_error(&err),
    };

    let result = insert_user(&state.pool, &user_id, &password_hash, &payload.username, &payload.phone_number, &payload.email).await;

    if let Err(err) = result {
        return handle_database_error(&err);
    }

    return (
        StatusCode::CREATED,
        Json(ApiResponse::success("user registered successfully")),
    );
}

pub async fn handle_logout(State(state): State<AppState>, jar: CookieJar) -> (StatusCode, CookieJar, Json<ApiResponse>) {

    let session_id = extract_cookie(&jar);
    if session_id.is_none() {
        return (
            StatusCode::UNAUTHORIZED,
            jar,
            Json(ApiResponse::error("Not authenticated")),
        );
    }
    let session_id = session_id.unwrap();

    let result = expire_session(&state.pool, &session_id).await;

    if let Err(err) = result {
        let (status, body) = handle_database_error(&err);
        return (status, jar, body);
    }

    state.logged_users.lock().unwrap().remove(&session_id);

    let jar = jar.remove(Cookie::from("session_id"));

    return (
        StatusCode::OK,
        jar,
        Json(ApiResponse::success("logged out successfully")),
    );
}


/* TO DO :
    - make the delete account method
 */