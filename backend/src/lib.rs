pub mod auth;
pub mod state;
pub mod user;
pub mod utilities;
pub mod chat;
pub mod friends;

use crate::auth::auth_handler::{delete_account, handle_login, handle_logout, handle_register};
use crate::state::AppState;
use crate::user::{
    notifications_sound::{ update_conversation_notification_sound, update_group_notification_sound },
    profile_photo::{get_profile_photo, set_profile_photo},
    user_handler::{
        change_description, change_notification_settings, change_password, change_username,
        get_user_context, change_theme, change_global_conversation_settings, update_privacy_settings,
        fetch_privacy_settings, change_user_asset
    },
    contacts::{ search_users }
};
use crate::chat::{ chat_backgrounds::{ update_chat_background, get_chat_background } };
use crate::friends::friends_handler::{ send_friend_request, answer_friend_request };

use axum::{
    Router,
    routing::{delete, get, post},
};

pub fn build_router(state: AppState) -> Router {
    return Router::new()
        .route("/api/auth/register", post(handle_register))
        .route("/api/auth/login", post(handle_login))
        .route("/api/auth/logout", delete(handle_logout))
        .route("/api/auth/delete_account", delete(delete_account))
        .route("/api/user/get_user_context", get(get_user_context))
        .route("/api/user/change_asset/{asset_name}", post(change_user_asset))
        /* 
        .route("/api/user/change_username", post(change_username))
        .route("/api/user/change_description", post(change_description)) */
        .route("/api/user/change_password", post(change_password))
        .route(
            "/api/user/change_notification_settings",
            post(change_notification_settings),
        )
        .route("/api/user/change_theme", post(change_theme))
        .route(
            "/api/user/global_conversation_preferences",
            post(change_global_conversation_settings),
        )
        .route("/api/user/update_profile_photo", post(set_profile_photo))
        .route("/api/user/profile_photo", get(get_profile_photo))
        .route("/api/user/change_group_sound", post(update_group_notification_sound))
        .route("/api/user/change_private_sound", post(update_conversation_notification_sound))
        .route("/api/user/change_privacy_settings", post(update_privacy_settings))
        .route("/api/user/get_privacy_settings", get(fetch_privacy_settings))
        .route("/api/chat/custom_background", post(update_chat_background))
        .route("/api/chat/get_chat_background", get(get_chat_background))

        .route("/api/friends/send_friend_request", post(send_friend_request))
        .route("/api/friends/answer_request", post(answer_friend_request))
       
       .route("/api/user/search_users", get(search_users))
        .with_state(state);
}