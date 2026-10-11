use axum::{Json, extract::{Path, State}, http::{StatusCode}, response::{ IntoResponse }};
use axum_extra::extract::cookie::{CookieJar};

use crate::state::{self, AppState};
use crate::auth::models::ApiResponse;
use crate::utilities::{
    session::authorize_user,
    error_handling::handle_database_error
};
use crate::chat::{
    repository::{ set_chat_settings, get_chat_settings },
    models::ChatSettings
};


pub async fn change_chat_settings(State(state): State<AppState>, Path(chat_id): Path<String>, jar: CookieJar, Json(payload): Json<ChatSettings>) -> (CookieJar, impl IntoResponse) {
    
    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let (Some(chat_theme), Some(custom_colors)) = (payload.chat_theme, payload.custom_colors) else {
        return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Missing chat theme and custom colors fields"))).into_response())
    };

    match set_chat_settings(&state.pool, &user_id, &chat_id, &chat_theme, &custom_colors).await {
        Ok(true) => (jar, (StatusCode::OK, Json(ApiResponse::success("Chat settings updated successfully"))).into_response()),
        Ok(false) => (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error("Chat not found or access denied"))).into_response()),
        Err(err) => {
                let (status, body) = handle_database_error(&err);
                (jar, (status, body).into_response())
        }
    }
}

pub async fn fetch_chat_settings(State(state): State<AppState>, Path(chat_id): Path<String>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let settings = match get_chat_settings(&state.pool, &user_id, &chat_id).await {
        Ok(Some(info)) => info,
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("Chat not found or access denied"))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response())
        }
    };

    (jar, (StatusCode::OK, Json(settings)).into_response())

}