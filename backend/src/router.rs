use axum::extract::DefaultBodyLimit;
use axum::{
    Router,
    routing::{delete, get, patch, post, put},
};

use crate::auth::auth_handler::{delete_account, handle_login, handle_logout, handle_register};
use crate::chat::chat_backgrounds::{get_chat_background, update_chat_background};
use crate::friends::friends_handler::{
    answer_friend_request, block_user, blocked_users, delete_friend, delete_friend_request, get_friend_requests, get_friends, send_friend_request, unblock_user,
};
use crate::state::AppState;
use crate::user::{
    contacts::search_users,
    notifications_sound::{update_conversation_notification_sound, update_group_notification_sound},
    profile_photo::{get_profile_photo, set_profile_photo},
    user_handler::{change_password, change_theme, change_user_asset, change_user_settings, fetch_user_settings, get_user_context},
};

const UPLOAD_LIMIT: usize = 50 * 1024 * 1024;
const DEFAULT_LIMIT: usize = 50 * 1024;

pub fn build_router(state: AppState) -> Router {
    let upload_routes = Router::new()
        .route("/api/user/profile_photo", get(get_profile_photo).put(set_profile_photo))
        .route("/api/chat/background", put(update_chat_background).get(get_chat_background))
        .layer(DefaultBodyLimit::max(UPLOAD_LIMIT));

    let api_routes = Router::new()
        .route("/api/auth/register", post(handle_register))
        .route("/api/auth/login", post(handle_login))
        .route("/api/auth/logout", delete(handle_logout))
        .route("/api/auth", delete(delete_account))

        .route("/api/user/profile", get(get_user_context))
        .route("/api/user/password", put(change_password))
        .route("/api/user/assets/{asset_name}", put(change_user_asset))
        .route("/api/user/theme", post(change_theme))
        .route("/api/user/block", post(block_user).get(blocked_users).delete(unblock_user))
        .route("/api/user/search", get(search_users))

        .route("/api/settings", get(fetch_user_settings).patch(change_user_settings))
        .route("/api/settings/group_sound", post(update_group_notification_sound))
        .route("/api/settings/private_sound", post(update_conversation_notification_sound))
        
        .route("/api/friends", get(get_friends))
        .route("/api/friends/{username}", delete(delete_friend))
        .route("/api/friends/requests", get(get_friend_requests).delete(delete_friend_request).post(send_friend_request))
        .route("/api/friends/requests/answer", patch(answer_friend_request))
        .layer(DefaultBodyLimit::max(DEFAULT_LIMIT));

    Router::new().merge(api_routes).merge(upload_routes).with_state(state)
}
