use sqlx::MySqlPool;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tokio::sync::Semaphore;

#[derive(Clone)]
pub struct AppState {
    pub pool: MySqlPool,
    pub logged_users: Arc<Mutex<HashMap<String, String>>>,
    pub host_ip: String,
    pub hash_permits: Arc<Semaphore>,
    pub dummy_hash: Arc<String>,
}
