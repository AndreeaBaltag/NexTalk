use axum::{Json, extract::State, http::{StatusCode, header}, response::IntoResponse, body::Body};
use axum_extra::extract::cookie::{CookieJar};


use crate::state::AppState;
use crate::auth::models::ApiResponse;
use crate::friends::{
    models::FriendRequest,
    repository::{ create_friend_request, friendship_exists, get_uid_by_username }
};
use crate::utilities::{
    error_handling::handle_database_error,
    session::authorize_user
};

pub async fn send_friend_request(State(state): State<AppState>, 
    jar: CookieJar, Json(payload): Json<FriendRequest>) -> (CookieJar, impl IntoResponse) {

    let (_session_id, user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    let receiver_id = match get_uid_by_username(&state.pool, &payload.username).await {
        Ok(uid) => uid.unwrap(),
        Ok(None) => return (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error(format!("User: {} not found", payload.username)))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response())
        }        
    };

    let _exists = match friendship_exists(&state.pool, &receiver_id, &user_id).await {
        Ok(false) => false,
        Ok(true) => return (jar, (StatusCode::BAD_REQUEST, Json(ApiResponse::error(format!("{} had already sent you a friend request", payload.username)))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response())
        }
    };

    match create_friend_request(&state.pool, &user_id, &receiver_id).await {
        Ok(_) => return (jar, (StatusCode::OK, Json(ApiResponse::success(format!("Friend request sent to {}", payload.username)))).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response())
        }
    };

}
