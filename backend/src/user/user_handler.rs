use axum::{Json, extract::{Path, State}, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::{CookieJar};

use crate::state::AppState;
use crate::auth::models::ApiResponse;

use crate::utilities::{
    cookie_jar::extract_cookie,
    session::authorize_user,
    crypto::{hash_password, verify_password},
    error_handling::handle_database_error
};

use crate::user::{
    models::{
    ChangeDescriptionRequest, 
    ChangePasswordRequest, 
    ChangeThemeRequest,
    ChangeUsernameRequest, 
    GlobalConvSettings, 
    GlobalUserInfo, 
    NotifSettingsRequest, 
    PrivacySettings,
    ChangeAssetRequest
},
    repository::{
        get_user_data, get_username, get_description, get_password,
        set_new_username, set_new_description, set_new_password, set_notification_preferences, set_theme_preferences, 
        set_global_conversation_preferences, change_privacy_settings, get_privacy_settings,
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

    let user_info = GlobalUserInfo {
        username: profile.username, description: profile.description, phone_number: profile.phone_number,
        preferences: profile.preferences,
        notification_preferences: profile.notification_preferences,
        global_conversation_autodelete: profile.global_conversation_autodelete,
        global_conversation_autodelete_message: profile.global_conversation_autodelete_message,
        new_chat_availability: profile.new_chat_availability,
    };

    (jar, (StatusCode::OK, Json(user_info)).into_response())
}

pub async fn change_username(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<ChangeUsernameRequest>,) -> (CookieJar, impl IntoResponse) {
    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
    };

    let current_username = match get_username(&state.pool, &user_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    if payload.username == current_username {
        return (
            jar, 
            (StatusCode::BAD_REQUEST, Json(ApiResponse::error("New username must be different"))).into_response()
        );
    }

    match set_new_username(&state.pool, &user_id, &payload.username).await {
        Ok(_) => (
            jar, 
            (StatusCode::OK, Json(ApiResponse::success("Username updated successfully"))).into_response()
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
} // to wipe out

pub async fn change_user_asset(State(state): State<AppState>, Path(asset_name): Path<String>, jar: CookieJar, Json(payload): Json<ChangeAssetRequest>) -> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let allowed_columns = ["username", "description", "notification_settings", "theme"];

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

pub async fn change_description(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<ChangeDescriptionRequest>,) -> (CookieJar, impl IntoResponse) {
    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
    };

    let current_description = match get_description(&state.pool, &user_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    if payload.description == current_description {
        return (
            jar, 
            (StatusCode::BAD_REQUEST, Json(ApiResponse::error("New description must be different"))).into_response()
        );
    }

    match set_new_description(&state.pool, &user_id, &payload.description).await {
        Ok(0) => (
            jar, 
            (StatusCode::NOT_FOUND, Json(ApiResponse::error("User not found"))).into_response()
        ),
        Ok(_) => (
            jar, 
            (StatusCode::OK, Json(ApiResponse::success("Description updated successfully"))).into_response()
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

pub async fn change_password(State(state): State<AppState>, jar: CookieJar, Json(payload): Json<ChangePasswordRequest>,) 
-> (CookieJar, impl IntoResponse) {
    let Some(session_id) = extract_cookie(&jar) else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Not logged in"))).into_response());
    };

    let Some(user_id) = state.logged_users.lock().unwrap().get(&session_id).cloned() else {
        return (jar, (StatusCode::UNAUTHORIZED, Json(ApiResponse::error("Session not found"))).into_response());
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
        return (
            jar, 
            (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Incorrect password"))).into_response()
        );
    }

    if verify_password(&stored_hash, &payload.new_password).is_ok() {
        return (
            jar, 
            (StatusCode::BAD_REQUEST, Json(ApiResponse::error("New password must be different"))).into_response()
        );
    }

    let new_hash = match hash_password(&payload.new_password) {
        Ok(hash) => hash,
        Err(_) => return (
            jar, 
            (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiResponse::error("Failed to hash new password"))).into_response()
        ),
    };

    match set_new_password(&state.pool, &user_id, &new_hash).await {
        Ok(_) => (
            jar, 
            (StatusCode::OK, Json(ApiResponse::success("Password changed successfully"))).into_response()
        ),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            (jar, (status, body).into_response())
        }
    }
}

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