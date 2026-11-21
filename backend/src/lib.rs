pub mod router;
pub mod state;
pub mod auth {
    pub mod auth_handler;
    pub mod models;
    pub mod repository;
}
pub mod chat {
    pub mod chat_backgrounds;
    pub mod chat_settings;
    pub mod models;
    pub mod repository;
}
pub mod friends {
    pub mod friends_handler;
    pub mod models;
    pub mod repository;
}
pub mod user {
    pub mod contacts;
    pub mod models;
    pub mod notifications_sound;
    pub mod profile_photo;
    pub mod repository;
    pub mod user_handler;
}
pub mod utilities {
    pub mod common_models;
    pub mod common_queries;
    pub mod cookie_jar;
    pub mod crypto;
    pub mod error_handling;
    pub mod file_handling;
    pub mod session;
}

pub use router::build_router;
