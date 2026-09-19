use serde::{ Serialize, Deserialize };


#[derive(Deserialize)]
pub struct RegisterRequest {
    pub username: String,
    pub password: String, 
    pub phone_number: String,
    pub email: String,
}

#[derive(Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String, 
}

#[derive(Serialize)]
pub struct ApiResponse {
    pub status: String, 
    pub message: String
}

impl ApiResponse {
    pub fn success(message: impl Into<String>) ->Self {
        Self {
            status: "success".to_string(), 
            message: message.into()
        }
    }

    pub fn error(message: impl Into<String>) ->Self {
        Self {
            status: "error".to_string(), 
            message: message.into()
        }
    }
}


#[derive(Deserialize)]
pub struct DeleteAccountRequest {
    pub password: String,
}