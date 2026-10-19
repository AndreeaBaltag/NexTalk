 [ ] write tests for each endpoint or at least the new ones that haven't been used


 [ ] update the code in account/settings/conversations to support conversation auto-delete settings + uploading custom background images
 [ ] update the code for changing the notification sounds
 [ ] removing friends, blocking users

 [ ] Update the database every time a user makes a request and modify it's last_active field in the current session


-------------------------------------------------------------------------------------------------------------------------------

 [x] The 30-day expiry exists only in the cookie. The server never checks started_at or last_active, so a stolen cookie works forever. 
     Startup also reloads every session with ended_at IS NULL, so expired sessions come back, and the in-memory map grows without bound.

     -- Made an event scheduler for the database, so every 30 days the session gets expired if it didn't end and the user wasn't active for 30 days

 [x] The database connection is probably unencrypted (Cargo.toml). sqlx is built with only ["runtime-tokio","mysql"], so TLS support is absent. 
     With a remote ip:port in DATABASE_URL, password hashes, emails and phone numbers cross the network in cleartext. 
     Add tls-rustls and ?ssl-mode=required to the URL.

    -- Add this in cargo.toml:  sqlx = { version = "0.8", features = ["runtime-tokio", "tls-rustls", "mysql"] }
                                rustls = { version = "0.23", default-features = false, features = ["ring", "std"] }

        and this in .env DATABASE_URL=mysql://user:pass@db.example.com:3306/mydb?ssl-mode=required 
            (make some replacements for the password, user, database name and port);


