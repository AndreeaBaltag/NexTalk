pub mod auth;
pub mod state;
pub mod user;
pub mod utilities;
pub mod chat;
pub mod friends;

use crate::auth::auth_handler::{ delete_account, handle_login, handle_logout, handle_register };
use crate::state::AppState;
use crate::user::{
    notifications_sound::{ update_conversation_notification_sound, update_group_notification_sound },
    profile_photo::{ get_profile_photo, set_profile_photo },
    user_handler::{ change_password, get_user_context, change_user_asset, change_user_settings, fetch_user_settings, change_theme },
    contacts::{ search_users }
};
use crate::chat::{ chat_backgrounds::{ update_chat_background, get_chat_background } };
use crate::friends::friends_handler::{ 
    send_friend_request, answer_friend_request, 
    delete_friend_request, get_friend_requests, 
    get_friends, delete_friend 
};

use axum::extract::DefaultBodyLimit;
use axum::{
    Router,
    routing::{delete, get, post, patch, put},
};

const UPLOAD_LIMIT: usize = 50 * 1024 * 1024;

pub fn build_router(state: AppState) -> Router {
    Router::new()
        .layer(DefaultBodyLimit::max(64 * 1024))// 64KB limit for all requests by default

        .route("/api/auth/register", post(handle_register))
        .route("/api/auth/login", post(handle_login))
        .route("/api/auth/logout", delete(handle_logout))
        .route("/api/auth", delete(delete_account))
       
        .route("/api/user/profile", get(get_user_context))
       
        .route("/api/user/password", put(change_password))
        .route("/api/user/assets/{asset_name}", put(change_user_asset))
        
        .route("/api/settings", get(fetch_user_settings).patch(change_user_settings))
        .route("/api/settings/change_group_sound", post(update_group_notification_sound))
        .route("/api/settings/change_private_sound", post(update_conversation_notification_sound))
        
        .route("/api/user/search", get(search_users))

        .route("/api/user/profile_photo", get(get_profile_photo).put(set_profile_photo))
        .layer(DefaultBodyLimit::max(UPLOAD_LIMIT))

        .route("/api/chat/background", put(update_chat_background).get(get_chat_background))
        .layer(DefaultBodyLimit::max(UPLOAD_LIMIT))

        .route("/api/user/change_theme", post(change_theme))    
        
        .route("/api/friends", get(get_friends))
        .route("/api/friends/{username}", delete(delete_friend))
        .route("/api/friends/get_requests", get(get_friend_requests))
        .route("/api/friends/friend_request", delete(delete_friend_request).post(send_friend_request))
        .route("/api/friends/requests/answer", patch(answer_friend_request))
       
        .route("/api/user/search_users", get(search_users))

        .route("/api/user/block", post(crate::friends::friends_handler::block_user))
        .route("/api/user/block", delete(crate::friends::friends_handler::unblock_user))
        .route("/api/user/block", get(crate::friends::friends_handler::blocked_users))
        .with_state(state)
}