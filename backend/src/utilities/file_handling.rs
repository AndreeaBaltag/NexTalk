use axum::extract::Multipart;
use std::path::PathBuf;
use tokio::fs;

pub enum UploadError {
    TooLarge,
    WriteFailed,
    ReadFailed,
    MissingField,
    UnsupportedType,
}

pub enum FetchFileError {
    NotFound,
    ReadFailed,
}

pub const ALLOWED_IMAGE_TYPES: [(&str, &str); 2] = [("image/jpeg", "jpg"), ("image/png", "png")];
pub const PHOTO_DIR: &str = "FileSystem/profile_photos";


pub async fn store_file(
    mut multipart: Multipart, field_name: &str, file_name: &str, destination: &str, max_size: usize, allowed_types: &[(&str, &str)],
) -> Result<PathBuf, UploadError> {
    while let Some(field) = multipart.next_field().await.map_err(|_| UploadError::ReadFailed)? {
        if field.name() != Some(field_name) {
            continue;
        }

        let content_type = field.content_type().unwrap_or("").to_string();
        let extention = allowed_types
            .iter()
            .find(|(ct, _)| *ct == content_type)
            .map(|(_, ext)| *ext)
            .ok_or(UploadError::UnsupportedType)?;

        let data = field.bytes().await.map_err(|_| UploadError::ReadFailed)?;

        if data.len() > max_size {
            return Err(UploadError::TooLarge);
        }

        fs::create_dir_all(destination).await.map_err(|_| UploadError::WriteFailed)?;

        let path = PathBuf::from(destination).join(format!("{}.{}", file_name, extention));
        fs::write(&path, &data).await.map_err(|_| UploadError::WriteFailed)?;

        return Ok(path);
    }

    Err(UploadError::MissingField)
}

pub async fn get_file(file_name: &str, destination: &str, allowed_types: &[(&str, &str)]) -> Result<(Vec<u8>, String), FetchFileError> {
    for (content_type, extension) in allowed_types {
        let path = PathBuf::from(destination).join(format!("{}.{}", file_name, extension));

        if fs::metadata(&path).await.is_ok() {
            match fs::read(&path).await {
                Ok(bytes) => return Ok((bytes, content_type.to_string())),
                Err(_) => return Err(FetchFileError::ReadFailed),
            }
        }
    }

    let default_path = PathBuf::from(destination).join("Default.png");
    if fs::metadata(&default_path).await.is_ok() {
        match fs::read(&default_path).await {
            Ok(bytes) => return Ok((bytes, "image/png".to_string())),
            Err(_) => return Err(FetchFileError::ReadFailed),
        }
    }

    Err(FetchFileError::NotFound)
}
