use axum::{Json, extract::{Query, State}, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::CookieJar;
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64_STANDARD};

use crate::{
    auth::models::ApiResponse, state::AppState, user::{
        models::{SearchUsersRequest, SearchUsersResponse}, repository::search_users_by_name
    }, utilities::{
        error_handling::handle_database_error, file_handling::get_file, session::authorize_user
    }
};


pub async fn search_users(State(state): State<AppState>, Query(params): Query<SearchUsersRequest>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let found_users = match search_users_by_name(&state.pool, &user_id, &params.username).await {
        Ok(users) if users.is_empty() => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("Users not found"))).into_response()),
        Ok(users) => users,
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    };

    const ALLOWED: [(&str, &str); 2] = [
        ("image/jpeg", "jpg"),
        ("image/png", "png")
    ];

    let mut results = Vec::with_capacity(found_users.len());

    for user in found_users {
        let photo = match get_file(&user.user_id, "FileSystem/profile_photos", &ALLOWED).await {
            Ok((bytes, _content_type)) => Some(BASE64_STANDARD.encode(bytes)),
            Err(_) => None
        };

        results.push(SearchUsersResponse {
            username: user.username,
            photo_base64: photo,
            friend_request_status: user.friend_request_status
        });
    }

    (jar, (StatusCode::OK, Json(results)).into_response())
}

