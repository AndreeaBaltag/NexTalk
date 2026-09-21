use axum::{Router, extract::DefaultBodyLimit, http::{HeaderValue, Method, header}, routing::{delete, get, post}};
use sqlx::MySqlPool;
use tower_http::cors::CorsLayer;
use axum_server::tls_rustls::RustlsConfig;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};

mod auth;
mod utilities;
mod state;
mod user;

use crate::{
    auth::auth_handler::{ handle_login, handle_logout, handle_register, delete_account }, 
    user::user_handler::{ 
        change_username, change_password, change_description, change_notification_settings,
        get_user_context , change_theme, change_global_conversation_settings
    },
    user::profile_photo::{ set_profile_photo }
};
use crate::state::AppState;


#[tokio::main]
async fn main() {

    dotenvy::dotenv().ok();
    let database_url = std::env::var("DATABASE_URL")
                        .expect("DATABASE_URL must be set in .env file");

    let pool = MySqlPool::connect(&database_url).await
                        .expect("Failed to connect to the database");

    println!("Database connected successfuly");

    let cors = CorsLayer::new()
    .allow_origin([
        "https://localhost:5173".parse::<HeaderValue>().unwrap(),
        "http://localhost:5173".parse::<HeaderValue>().unwrap(),
        "http://192.168.1.176:5173".parse::<HeaderValue>().unwrap(),
        "https://192.168.1.176:5173".parse::<HeaderValue>().unwrap(),
        ])
    .allow_methods([Method::GET, Method::POST, Method::OPTIONS, Method::DELETE])
    .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION])
    .allow_credentials(true);

    let state = AppState { pool, logged_users: Arc::new(Mutex::new(HashMap::new()))};

    let app = Router::new()
            .route("/api/auth/register", post(handle_register))
            .route("/api/auth/login", post(handle_login))
            .route("/api/auth/logout", delete(handle_logout))
            .route("/api/auth/delete_account", delete(delete_account))
            
            .route("/api/user/get_user_context", get(get_user_context))
            .route("/api/user/change_username", post(change_username))
            .route("/api/user/change_description", post(change_description))
            .route("/api/user/change_password", post(change_password))
            .route("/api/user/change_notification_settings", post(change_notification_settings))
            .route("/api/user/change_theme", post(change_theme))
            .route("/api/user/global_conversation_preferences", post(change_global_conversation_settings))
            .route("/api/user/update_profile_photo", post(set_profile_photo))
            .layer(DefaultBodyLimit::max(55 * 1024 * 1024))
            .layer(cors)
            .with_state(state);

    let path = std::env::var("KEY_PATH").expect("KEY_PATH must be set in .env file");

    let config = RustlsConfig::from_pem_file(
                format!("certs/{}.pem", path),
                format!("certs/{}-key.pem", path)).await.unwrap();

    let addr = "0.0.0.0:3000".parse().unwrap();

    println!("The server is running on {}", addr);

    axum_server::bind_rustls(addr, config)
    .serve(app.clone().into_make_service())
    .await
    .unwrap();
    
    
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").
                    await.unwrap();

    println!("The server is running");
    axum::serve(listener, app).await.unwrap();
}