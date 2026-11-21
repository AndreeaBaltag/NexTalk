use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
    response::IntoResponse,
};
use serde::Serialize;
use sqlx::MySqlPool;
use std::future::Future;

use crate::auth::models::ApiResponse;
use crate::{
    state::AppState,
    user::{
        models::{Theme, UserSettings},
        repository::set_user_settings,
    },
    utilities::crypto::{hash_password_async, verify_password_async},
};

use crate::utilities::{error_handling::ApiError, session::AuthUser};

use crate::user::{
    models::{ChangeAssetRequest, ChangePasswordRequest},
    repository::{get_password, get_user_data, get_user_settings, set_new_password, set_user_asset},
};

pub async fn change_theme(
    State(state): State<AppState>, user: AuthUser, Json(payload): Json<Theme>,
) -> Result<impl IntoResponse, ApiError> {
    let json_value = serde_json::to_string(&payload).map_err(|_| ApiError::internal())?;

    if !set_user_settings(&state.pool, &user.user_id, &[&json_value], &["theme_preferences"]).await? {
        return Err(ApiError::bad_request("Theme settings must be different"));
    }

    Ok((StatusCode::OK, Json(ApiResponse::success("Theme settings updated successfully"))))
}

async fn fetch_data<T, F, Fut>(state: &AppState, user: &AuthUser, fetch: F) -> Result<Json<T>, ApiError>
where
    T: Serialize,
    F: FnOnce(MySqlPool, String) -> Fut,
    Fut: Future<Output = Result<Option<T>, sqlx::Error>>,
{
    let data = fetch(state.pool.clone(), user.user_id.clone())
        .await?
        .ok_or_else(|| ApiError::not_found("User not found"))?;

    Ok(Json(data))
}

pub async fn get_user_context(State(state): State<AppState>, user: AuthUser) -> Result<impl IntoResponse, ApiError> {
    fetch_data(&state, &user, |pool, id| async move { get_user_data(&pool, &id).await }).await
}

pub async fn fetch_user_settings(State(state): State<AppState>, user: AuthUser) -> Result<impl IntoResponse, ApiError> {
    fetch_data(&state, &user, |pool, id| async move { get_user_settings(&pool, &id).await }).await
}

pub async fn change_user_asset(
    State(state): State<AppState>, Path(asset_name): Path<String>, user: AuthUser, Json(payload): Json<ChangeAssetRequest>,
) -> Result<impl IntoResponse, ApiError> {
    const ALLOWED_COLUMNS: [&str; 2] = ["username", "description"];

    if !ALLOWED_COLUMNS.contains(&asset_name.as_str()) {
        return Err(ApiError::bad_request("Asset name not supported"));
    }

    if !set_user_asset(&state.pool, &user.user_id, &payload.new_asset, &asset_name).await? {
        return Err(ApiError::bad_request(format!("New {asset_name} must be different")));
    }

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(format!("{asset_name} updated successfully"))),
    ))
}

pub async fn change_user_settings(
    State(state): State<AppState>, user: AuthUser, Json(payload): Json<UserSettings>,
) -> Result<impl IntoResponse, ApiError> {
    let (keys, values) = payload.to_columns();

    if keys.is_empty() {
        return Err(ApiError::bad_request("No settings provided"));
    }

    let key_refs: Vec<&str> = keys.iter().map(String::as_str).collect();
    let value_refs: Vec<&str> = values.iter().map(String::as_str).collect();

    if !set_user_settings(&state.pool, &user.user_id, &value_refs, &key_refs).await? {
        return Err(ApiError::bad_request("The settings values must be different"));
    }

    Ok((StatusCode::OK, Json(ApiResponse::success("Settings updated successfully"))))
}

pub async fn change_password(
    State(state): State<AppState>, user: AuthUser, Json(payload): Json<ChangePasswordRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let stored_hash = get_password(&state.pool, &user.user_id)
        .await?
        .ok_or_else(|| ApiError::not_found("User not found"))?;

    verify_password_async(&state.hash_permits, stored_hash, payload.current_password.clone())
        .await
        .map_err(|err| match err {
            argon2::password_hash::Error::Password => ApiError::new(StatusCode::FORBIDDEN, "Current password is incorrect"),
            other => ApiError::from(other),
        })?;

    if payload.new_password == payload.current_password {
        return Err(ApiError::bad_request("New password must be different"));
    }

    let new_hash = hash_password_async(&state.hash_permits, payload.new_password).await?;

    set_new_password(&state.pool, &user.user_id, &new_hash).await?;

    Ok((StatusCode::OK, Json(ApiResponse::success("Password changed successfully"))))
}
