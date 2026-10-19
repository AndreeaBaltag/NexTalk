use std::sync::Arc;
use tokio::sync::Semaphore;

use argon2::password_hash::{SaltString, rand_core::OsRng};
use argon2::password_hash::Error as HashError;
use argon2::{Algorithm, Argon2, Params, PasswordHash, PasswordHasher, PasswordVerifier, Version};

fn build_argon2() -> Argon2<'static> {
    // 64 MiB memory, 3 passes, 1 lane
    let params = Params::new(64 * 1024, 3, 1, None).expect("valid argon2 params");
    Argon2::new(Algorithm::Argon2id, Version::V0x13, params)
}

pub fn hash_password(password: &str) -> Result<String, HashError> {
    let salt = SaltString::generate(&mut OsRng);
    let hash = build_argon2().hash_password(password.as_bytes(), &salt)?;
    Ok(hash.to_string())
}

pub fn verify_password(stored_hash: &str, password: &str) -> Result<(), HashError> {
    let parsed_hash = PasswordHash::new(stored_hash)?;
    Argon2::default().verify_password(password.as_bytes(), &parsed_hash)
}

pub async fn hash_password_async(
    limiter: &Arc<Semaphore>,
    password: String,
) -> Result<String, HashError> {
    let permit = limiter.clone().acquire_owned().await.map_err(|_| HashError::Crypto)?;

    tokio::task::spawn_blocking(move || {
        let result = hash_password(&password);
        drop(permit);
        result
    })
    .await
    .map_err(|_| HashError::Crypto)?
}

pub async fn verify_password_async(
    limiter: &Arc<Semaphore>,
    stored_hash: String,
    password: String,
) -> Result<(), HashError> {
    let permit = limiter.clone().acquire_owned().await.map_err(|_| HashError::Crypto)?;

    tokio::task::spawn_blocking(move || {
        let result = verify_password(&stored_hash, &password);
        drop(permit);
        result
    })
    .await
    .map_err(|_| HashError::Crypto)?
}