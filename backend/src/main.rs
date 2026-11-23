use axum::{
    extract::DefaultBodyLimit,
    http::{HeaderValue, Method, header},
};
use axum_server::tls_rustls::RustlsConfig;
use backend::{build_router, state::AppState, utilities::session::populate_logged_users_map};
use sqlx::MySqlPool;
use std::collections::HashMap;
use std::env;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use tokio::sync::Semaphore;
use tower_http::cors::CorsLayer;

#[tokio::main]
async fn main() {
    rustls::crypto::ring::default_provider()
        .install_default()
        .expect("failed to install rustls crypto provider");

    dotenvy::dotenv().ok();

    let database_url = env::var("DATABASE_URL").expect("DATABASE_URL must be set in .env file");

    let host_ip = env::var("KEY_PATH").expect("KEY_PATH must be set in .env file");

    let pool = MySqlPool::connect(&database_url).await.expect("Failed to connect to the database");

    println!("Database connected successfully");

    let http_frontend_url = format!("http://{}:5173", host_ip).parse::<HeaderValue>().unwrap();
    let https_frontend_url = format!("https://{}:5173", host_ip).parse::<HeaderValue>().unwrap();

    let cors = CorsLayer::new()
        .allow_origin([
            "https://localhost:5173".parse::<HeaderValue>().unwrap(),
            "http://localhost:5173".parse::<HeaderValue>().unwrap(),
            http_frontend_url,
            https_frontend_url,
        ])
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::OPTIONS,
            Method::DELETE,
            Method::PUT,
            Method::PATCH,
        ])
        .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION])
        .allow_credentials(true);

    let state = AppState {
        pool,
        logged_users: Arc::new(Mutex::new(HashMap::new())),
        host_ip: host_ip.clone(),
        hash_permits: Arc::new(Semaphore::new(8)),
        dummy_hash: Arc::new(backend::utilities::crypto::hash_password("dummy-password").unwrap()),
        last_write: Arc::new(Mutex::new(HashMap::new())),
    };

    populate_logged_users_map(&state).await;

    let app = build_router(state).layer(DefaultBodyLimit::max(50 * 1024 * 1024)).layer(cors);

    let cert_path = PathBuf::from(format!("certs/{}.pem", host_ip));
    let key_path = PathBuf::from(format!("certs/{}-key.pem", host_ip));

    let config = RustlsConfig::from_pem_file(cert_path, key_path).await.unwrap();

    let addr = "0.0.0.0:3000".parse().unwrap();

    println!("The server is running on https://{}", addr);

    axum_server::bind_rustls(addr, config)
        .serve(app.clone().into_make_service())
        .await
        .unwrap();
}
