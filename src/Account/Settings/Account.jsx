import { useState } from "react"

import "../Account.css"

export default function Account() {
    const [profileData, setProfileData] = useState({})

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value })
    }

    const handleChangePassword = () => {
        //daca newPassword === password return
        //daca parola !== password return
    }

    const handleDeleteAccount = () => {
        //daca parola !== password return
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Account settings</h1>

            <div className="profileFields">
                <div className="profileField">
                    <label>Change password</label>

                    <div className="inputWrapper">
                        <input 
                            type="text" name="newPassword"
                            onChange={handleChange} 
                            placeholder="New password" maxLength="25"
                        />
                    </div>
                    
                    <div className="inputWrapper">
                        <input 
                            type="password" name="confirmPassword"
                            onChange={handleChange} 
                            placeholder="Confirm password" maxLength="25"
                        />
                    </div>
                </div>

                <button className="saveProfileBtn" style={{marginTop: "0"}}
                    onClick={() => handleChangePassword()}
                >
                    Save
                </button>

                <h2>Your statistics</h2>
                
                <div id="profileStatistics">
                    <h3>Messages sent: 
                        <span style={{fontWeight: "300", marginLeft: "5px"}}>
                            3
                        </span>
                    </h3>

                    <h3>Messages received: 
                        <span style={{fontWeight: "300", marginLeft: "5px"}}>
                            4
                        </span>
                    </h3>

                    <h3>Reacted to messages: 
                        <span style={{fontWeight: "300", marginLeft: "5px"}}>
                            5
                        </span>
                    </h3>

                    <h3>Reactions received: 
                        <span style={{fontWeight: "300", marginLeft: "5px"}}>
                            6
                        </span>
                    </h3>

                    <h3>Contacts: 
                        <span style={{fontWeight: "300", marginLeft: "5px"}}>
                            2
                        </span>
                    </h3>

                    <h3>Chats most with: 
                        <span style={{fontWeight: "300", marginLeft: "5px"}}>
                            Gigel calu (@gigelcalu)
                        </span>
                    </h3>
                </div>

                <div id="deleteAccount">
                    <div className="profileField">
                        <label>Delete account</label>

                        <div className="inputWrapper">
                            <input 
                                type="password" name="deleteAccountPassword"
                                onChange={handleChange} 
                                placeholder="Password" maxLength="25"
                            />
                        </div>
                    </div>

                    <button className="saveProfileBtn"
                        onClick={() => handleDeleteAccount()}
                    >
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    )
}