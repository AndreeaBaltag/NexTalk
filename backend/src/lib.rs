pub mod auth;
pub mod utilities;
pub mod state;
pub mod user;

use axum::{routing::{post, delete, get}, Router};
use crate::auth::auth_handler::{handle_register, handle_login, handle_logout, delete_account};
use crate::user::{user_handler::{
    get_user_context, change_username, change_password, change_description, change_notification_settings
}, profile_photo::set_profile_photo};
use crate::state::AppState;

pub fn build_router(state: AppState) -> Router {
    Router::new()
        .route("/api/auth/register", post(handle_register))
        .route("/api/auth/login", post(handle_login))
        .route("/api/auth/logout", delete(handle_logout))
        .route("/api/auth/delete_account", delete(delete_account))
        .route("/api/user/get_user_context", get(get_user_context))
        .route("/api/user/change_username", post(change_username))
        .route("/api/user/change_description", post(change_description))
        .route("/api/user/change_password", post(change_password))
        .route("/api/user/change_notification_settings", post(change_notification_settings))
        .route("/api/user/update_profile_photo", post(set_profile_photo))
        .with_state(state)
}