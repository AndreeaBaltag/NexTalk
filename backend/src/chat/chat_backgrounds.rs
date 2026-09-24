use axum::{Json, extract::State, http::{StatusCode, header}, response::IntoResponse, body::Body};
use axum_extra::extract::cookie::CookieJar;
use axum::extract::{Multipart, Query};

use crate::state::AppState;
use crate::utilities::{
    file_handling::{ store_file, get_file },
    session::authorize_user, 
    error_handling::{handle_database_error, map_fetch_error, map_upload_error }
};
use crate::auth::models::ApiResponse;

use crate::chat::{
    models::ChatBackgroundRequest,
    repository::verify_chat_membership
};


pub async fn update_chat_background(State(state): State<AppState>, Query(params): Query<ChatBackgroundRequest>, jar: CookieJar, multipart: Multipart) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let _is_member = match verify_chat_membership(&state.pool, &user_id, &params.chat_id).await {
        Ok(false) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("Chat not found or access denied"))).into_response()),
        Ok(true) => true,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    let destination = format!("FileSystem/user_files/{}/custom_backgrounds", user_id);

    const ALLOWED: [(&str, &str); 2] = [
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    match store_file(multipart,"photo", &params.chat_id, &destination, 5*1024*1024, &ALLOWED).await {
        Ok(_) => (jar, (StatusCode::OK, Json(ApiResponse::success("Background photo updated"))).into_response()),
        Err(err) => {
            let (status, body) = map_upload_error(err);
            return (jar, (status, body).into_response());
        }
    }

}

pub async fn get_chat_background(Query(params): Query<ChatBackgroundRequest>, State(state): State<AppState>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let _is_member = match verify_chat_membership(&state.pool, &user_id, &params.chat_id).await {
        Ok(false) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("Chat not found or access denied"))).into_response()),
        Ok(true) => true,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    const ALLOWED: [(&str, &str); 2] =[
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    let destination = format!("FileSystem/user_files/{}/custom_backgrounds", user_id);

    match get_file(&user_id, &destination, &ALLOWED).await {
        Ok((bytes, content_type)) => {
            let response = axum::http::Response::builder()
                .header(header::CONTENT_TYPE, content_type)
                .body(Body::from(bytes))
                .unwrap();
            (jar, response.into_response())
        }
        Err(err) => {
            let (status, body) = map_fetch_error(err);
            return (jar, (status, body).into_response());
        }
    }
}