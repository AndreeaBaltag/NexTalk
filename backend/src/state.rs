use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use sqlx::MySqlPool;

#[derive(Clone)]
pub struct AppState {
    pub pool: MySqlPool,
    pub logged_users: Arc<Mutex<HashMap<String, String>>>, // session_id -> user_id
    pub host_ip: String
}