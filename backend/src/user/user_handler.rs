use axum::{Json, extract::{Path, State}, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::{CookieJar};

use crate::{state::{AppState}, user::{models::ChangeSettingsRequest, repository::set_user_settings}};
use crate::auth::models::ApiResponse;

use crate::utilities::{
    session::authorize_user,
    crypto::{hash_password, verify_password},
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
        set_user_asset
    }
};



pub async fn get_user_context(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let profile = match get_user_data(&state.pool, &user_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    (jar, (StatusCode::OK, Json(profile)).into_response())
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

pub async fn change_user_settings(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<ChangeSettingsRequest>) -> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let allowed_columns = ["notification_preferences", 
    "theme_preferences",
    "email_visibility", 
    "description_visibility", 
    "new_chat_availability", 
    "convo_delete_enabled",
    "convo_delete_message" ];


    let (keys, values) = payload.to_columns();

    if keys.is_empty() {
        return (jar, (StatusCode::BAD_REQUEST,
            Json(ApiResponse::error("No settings provided"))).into_response());
    }

    if keys.iter().any(|k|  !allowed_columns.contains(&k.as_str())) {
        return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Asset name not supported"))).into_response())
    }

    let key_refs: Vec<&str> = keys.iter().map(String::as_str).collect();
    let value_refs: Vec<&str> = values.iter().map(String::as_str).collect();

    match set_user_settings(&state.pool, &user_id, &key_refs, &value_refs).await {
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

    if verify_password(&stored_hash, &payload.current_password).is_err() {
        return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Incorrect password"))).into_response());
    }

    if verify_password(&stored_hash, &payload.new_password).is_ok() {
        return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("New password must be different"))).into_response());
    }

    let new_hash = match hash_password(&payload.new_password) {
        Ok(hash) => hash,
        Err(_) => return (jar, (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to hash new password"))).into_response()),
    };

    match set_new_password(&state.pool, &user_id, &new_hash).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Password changed successfully"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}


/* 
pub async fn change_notification_settings(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<NotifSettingsRequest>) 
-> (CookieJar, impl IntoResponse) {
    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
    };

    let new_notif_prefs = serde_json::json!({
        "muteAllMessages": payload.muteAllMessages, "muteGroupMessages": payload.muteGroupMessages,
        "muteAllCalls": payload.muteAllCalls, "muteGroupCalls": payload.muteGroupCalls,
    });

    match set_notification_preferences(&state.pool, &user_id, &new_notif_prefs).await {
        Ok(0) => (
            jar, 
            (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()
        ),
        Ok(_) => (
            jar, 
            (StatusCode::OK, Json(ApiResponse::success("Notification settings updated successfully"))).into_response()
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

pub async fn change_theme(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<ChangeThemeRequest>) 
-> (CookieJar, impl IntoResponse) {
    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
    };

    let new_theme_prefs = serde_json::json!({
        "dataPalette": payload.dataPalette, "defaultFont": payload.defaultFont,
        "defaultPatternBackground": payload.defaultPatternBackground,
        "customBgEnabled": payload.customBgEnabled,
        "customPaletteEnabled": payload.customPaletteEnabled,
        "customColors": payload.customColors
    });

    match set_theme_preferences(&state.pool, &user_id, &new_theme_prefs).await {
        Ok(0) => (
            jar, 
            (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()
        ),
        Ok(_) => (
            jar, 
            (StatusCode::OK, Json(ApiResponse::success("Theme preferences updated successfully"))).into_response()
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

pub async fn change_global_conversation_settings(State(state): State<AppState>, jar: CookieJar, 
Json(payload): Json<GlobalConvSettings>) 
-> (CookieJar, impl IntoResponse) {
    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
    };

    match set_global_conversation_preferences(
        &state.pool, &user_id, 
        &payload.newConvRequests, payload.autoDeleteOnMessage, &payload.autoDeleteMessage
    ).await {
        Ok(0) => (
            jar, 
            (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()
        ),
        Ok(_) => (
            jar, 
            (StatusCode::OK, Json(ApiResponse::success("Conversation preferences updated successfully"))).into_response()
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

pub async fn update_privacy_settings(State(state): State<AppState>, jar: CookieJar, 
Json(payload): Json<PrivacySettings>) -> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };


    match change_privacy_settings(&state.pool, &user_id, &payload.email_visibility, &payload.description_visibility).await {
        Ok(0) => (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Privacy settings updated successfully"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

pub async fn fetch_privacy_settings(State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let settings = match get_privacy_settings(&state.pool, &user_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    let info = PrivacySettings {
        email_visibility: settings.email_visibility, 
        description_visibility: settings.description_visibility
    };

    (jar, (StatusCode::OK, Json(info)).into_response())

}



 */