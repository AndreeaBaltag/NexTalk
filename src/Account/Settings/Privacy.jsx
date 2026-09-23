import { useState } from "react"

import { customFetch, useTheme } from "../../Contexts.jsx"

import User from "../../assets/icons/User.svg?react"
import Delete from "../../assets/icons/Delete.svg?react"
import "../Account.css"

export default function Privacy() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const { privacyPreferences, setPrivacyPreferences } = useTheme()
    const [privacyData, setPrivacyData] = useState(privacyPreferences || {})

    const [responseMessage, setResponseMessage] = useState({ status: 0, message: "" })

    const selectStyle = {
        width: "100%", 
        background: "transparent", 
        border: "none", 
        outline: "none", 
        color: "var(--text)", 
        fontSize: "16px", 
        padding: "8px 0",
        cursor: "pointer"
    }

    const handleChange = (e) => {
        setPrivacyData({ ...privacyData, [e.target.name]: e.target.value })
    }

    const updateProfilePrivacy = async () => {
        try {
            let response = await customFetch(`https://${KEY_PATH}:3000/api/user/change_privacy_settings`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    email_visibility: privacyData.email_visibility, 
                    description_visibility: privacyData.description_visibility 
                })
            })

            let data = await response.json()
            const isOk = response.status === 200 || data.status === 200

            setResponseMessage({ 
                status: isOk ? 200 : response.status, 
                message: data.message || (isOk ? "Privacy settings saved" : "Failed to save privacy settings") 
            })

            if (isOk) setPrivacyPreferences(privacyData)
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        } catch (err) {
            setResponseMessage({ status: 500, message: "Server connection error" })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        }
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Privacy</h1>

            <div className="profileFields">
                <div className="profileField">
                    <label>Who can see your email</label>

                    <div className="inputWrapper">
                        <select 
                            name="email_visibility" 
                            value={privacyData.email_visibility || "public"} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="public">Everyone</option>
                            <option value="friends">Friends only</option>
                            <option value="private">Private</option>
                        </select>
                    </div>
                </div>
                
                <div className="profileField">
                    <label>Who can see your description</label>

                    <div className="inputWrapper">
                        <select 
                            name="description_visibility" 
                            value={privacyData.description_visibility || "public"} 
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="public">Everyone</option>
                            <option value="friends">Friends only</option>
                            <option value="private">Private</option>
                        </select>
                    </div>
                </div>

                {responseMessage.message && (
                    <h2 style={{ 
                        color: responseMessage.status === 200 ? "rgb(0, 200, 83)" : "rgb(255, 67, 67)",
                        fontSize: "14px",
                        marginTop: "5px"
                    }}>
                        {responseMessage.message}
                    </h2>
                )}

                <button className="saveProfileBtn"
                    onClick={() => updateProfilePrivacy()}
                >
                    Save Privacy Settings
                </button>

                <h2 style={{ marginTop: "20px", marginBottom: "-10px" }}>Blocked Accounts</h2>
                
                <div className="menuList" id="overflow" style={{ paddingInline: "0" }}>
                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>
                            <h2>Gigel Supăratu</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <User />
                            </div>
                            <h2>Ion Anonimu'</h2>
                        </div>
                        <Delete className="contactOptionsBtn"/>
                    </div>
                </div>
            </div>
        </div>
    )
}