use axum::{Json, extract::{Query, State}, http::StatusCode, response::IntoResponse};
use axum_extra::extract::cookie::CookieJar;

use crate::{
    state::AppState, 
    user::{
        models::SearchUsersRequest,
        repository::search_users_by_name
    },
    auth::models::ApiResponse,
    utilities::{
        error_handling::handle_database_error,
        session::authorize_user
    }
};


pub async fn search_users(State(state): State<AppState>, Query(params): Query<SearchUsersRequest>, jar: CookieJar) -> (CookieJar, impl IntoResponse) {

    let (_session_id, _user_id) = match authorize_user(&state, &jar) {
        Ok(ids) => ids,
        Err((status, body)) => return (jar, (status, body).into_response())
    };

    match search_users_by_name(&state.pool, &params.username).await {
        Ok(users) if users.is_empty() => (jar, (StatusCode::NOT_FOUND, Json(ApiResponse::error("Uses not found"))).into_response()),
        Ok(users) =>  (jar, (StatusCode::OK, Json(users)).into_response()),
        Err(err) => {
            let (status, body) = handle_database_error(&err);
            return (jar, (status, body).into_response());
        }
    }
}
