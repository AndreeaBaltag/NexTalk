use argon2::password_hash::{SaltString, rand_core::OsRng};
use argon2::{Argon2, PasswordHash, PasswordHasher, PasswordVerifier};
use argon2::password_hash::Error as HashError;


pub fn hash_password(password: &str) -> Result<String, HashError> {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();

    let hash = argon2.hash_password(password.as_bytes(), &salt)?;
    return Ok(hash.to_string())
}

pub fn verify_password(stored_hash: &str, password: &str) -> Result<(), HashError> {

    let parsed_hash = PasswordHash::new(stored_hash)?;
    return Argon2::default().verify_password(password.as_bytes(), &parsed_hash);

}
