use axum::{extract::DefaultBodyLimit, http::{HeaderValue, Method, header}};
use sqlx::MySqlPool;
use tower_http::cors::CorsLayer;
use axum_server::tls_rustls::RustlsConfig;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use backend::{build_router, state::AppState};

mod auth;
mod utilities;
mod state;
mod user;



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

    let app = build_router(state)
            .layer(DefaultBodyLimit::max(5 * 1024 * 1024))  
            .layer(cors);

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
