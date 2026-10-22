use serde::{Serialize};
use sqlx::{MySqlPool};
use std::future::Future;
use axum::{Json, extract::{Path, State}, http::{StatusCode}, response::{ IntoResponse, Response }};
use axum_extra::extract::cookie::{CookieJar};

use crate::{state::AppState, user::{models::{Theme, UserSettings}, repository::set_user_settings}, utilities::crypto::{hash_password_async, verify_password_async}};
use crate::auth::models::ApiResponse;

use crate::utilities::{
    session::authorize_user,
    error_handling::handle_database_error
};

use crate::user::{
    models::{
        ChangePasswordRequest,
        ChangeAssetRequest
    },
    repository::{
        get_user_data, 
        get_password, set_new_password,
        set_user_asset, get_user_settings
    }
};


pub async fn change_theme(
    State(state): State<AppState>, 
    jar: CookieJar, 
    Json(payload): Json<Theme>
) -> (CookieJar, impl IntoResponse) {
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let json_value = serde_json::to_string(&payload).unwrap_or_default();
    
    match set_user_settings(&state.pool, &user_id, &[&json_value], &["theme_preferences"]).await {
        Ok(true) => (jar, (StatusCode::OK, Json(ApiResponse::success("Theme settings updated successfully"))).into_response()),
        Ok(false) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Theme settings must be different"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}


async fn fetch_data<T, F, Fut>(state: &AppState, jar: CookieJar, fetch: F) -> (CookieJar, Response) 
where
    T: Serialize,
    F: FnOnce(MySqlPool, String) -> Fut,                
    Fut: Future<Output = Result<Option<T>, sqlx::Error>> {

    let (_session_id, user_id) = match authorize_user(state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let profile = match fetch(state.pool.clone(), user_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    (jar, (StatusCode::OK, Json(profile)).into_response())
}

pub async fn get_user_context(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {
    fetch_data(&state, jar, |pool, id| async move { get_user_data(&pool, &id).await }).await
}

pub async fn fetch_user_settings(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {
    fetch_data(&state, jar, |pool, id| async move { get_user_settings(&pool, &id).await }).await
}

pub async fn change_user_asset(State(state): State<AppState>, Path(asset_name): Path<String>, jar: CookieJar, Json(payload): Json<ChangeAssetRequest>) -> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let allowed_columns = ["username", "description"];

    if !allowed_columns.contains(&asset_name.as_str()) {
        return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Asset name not supported"))).into_response())
    }

    match set_user_asset(&state.pool, &user_id, &payload.new_asset,&asset_name).await {
        Ok(true) => (jar, (StatusCode::OK, Json(ApiResponse::success(format!("{} updated successfully", asset_name)))).into_response()),
        Ok(false) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error(format!("New {} must be different", asset_name)))).into_response()),
        Err(err) => {
                    let (status, body) = handle_database_error(&err);
                    (jar, (status, body).into_response())
        }
    }
    
}

pub async fn change_user_settings(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<UserSettings>) -> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    
    let (keys, values) = payload.to_columns();

    if keys.is_empty() {
        return (jar, (StatusCode::BAD_REQUEST,
            Json(ApiResponse::error("No settings provided"))).into_response());
    }

    let key_refs: Vec<&str> = keys.iter().map(String::as_str).collect();
    let value_refs: Vec<&str> = values.iter().map(String::as_str).collect();

    match set_user_settings(&state.pool, &user_id, &value_refs, &key_refs).await {
        Ok(true) => (jar, (StatusCode::OK, Json(ApiResponse::success("Settings updated successfully"))).into_response()),
        Ok(false) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("The settings values must be different"))).into_response()),
        Err(err) => {
                    let (status, body) = handle_database_error(&err);
                    (jar, (status, body).into_response())
        }
    }

}


pub async fn change_password(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<ChangePasswordRequest>,) 
-> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let stored_hash = match get_password(&state.pool, &user_id).await {
        Ok(Some(hash)) => hash,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    let password_unchanged = payload.new_password == payload.current_password;

    if let Err(_err) = verify_password_async(&state.hash_permits, stored_hash, payload.current_password).await {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Incorrect current password"))).into_response());
    }

    if password_unchanged {
        return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("New password must be different"))).into_response());
    }

    let new_hash = match hash_password_async(&state.hash_permits, payload.new_password).await {
        Ok(hash) => hash,
        Err(_) => {
            return (jar, (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to hash password"))).into_response());
        }
    };

    match set_new_password(&state.pool, &user_id, &new_hash).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Password changed successfully"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}