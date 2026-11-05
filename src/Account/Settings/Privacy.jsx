import { useState, useEffect } from "react"

import { customFetch, useTheme } from "../../Contexts.jsx"

import User from "../../assets/icons/User.svg?react"
import BlockUser from "../../assets/icons/BlockUser.svg?react"
import "../Account.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const getBlockedUsers = async () => {
    try {
        let result = await customFetch(`https://${KEY_PATH}:3000/api/user/block`, {
            method: "GET",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
        })

        let data = await result.json()
        const isOk = result.status === 200 || data.status === 200
        
        return isOk ? data : []
    } catch (err) {
        console.error(err)
        return []
    }
}

const unblockUser = async (username) => {
    try {
        let result = await customFetch(`https://${KEY_PATH}:3000/api/user/block`, {
            method: "DELETE",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username })
        })

        let data = await result.json()
        return data.status === "success" || result.status === 200
    } catch (err) {
        console.error(err)
        return false
    }
}

export default function Privacy() {
    const [blockedUsers, setBlockedUsers] = useState([])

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
            let result = await customFetch(`https://${KEY_PATH}:3000/api/settings`, {
                method: "PATCH",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    email_visibility: privacyData.email_visibility, 
                    description_visibility: privacyData.description_visibility 
                })
            })

            let data = await result.json()
            const isOk = result.status === 200 || data.status === 200

            setResponseMessage({ 
                status: isOk ? 200 : result.status, 
                message: data.message || (isOk ? "Privacy settings saved" : "Failed to save privacy settings") 
            })

            if (isOk) setPrivacyPreferences(privacyData)
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        } catch (err) {
            setResponseMessage({ status: 500, message: "Server connection error" })
            setTimeout(() => { setResponseMessage({ status: 0, message: "" }) }, 4000)
        }
    }

    useEffect(() => {
        getBlockedUsers().then(users => {
            if (Array.isArray(users)) setBlockedUsers(users)
        })
    }, [])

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
                            <option value="public">Public</option>
                            <option value="friends">Friends</option>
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
                            <option value="public">Public</option>
                            <option value="friends">Friends</option>
                            <option value="private">Private</option>
                        </select>
                    </div>
                </div>

                <button className="saveProfileBtn" onClick={() => updateProfilePrivacy()} 
                    style={{marginTop: "-8px"}} title="Save privacy settings"
                >
                    Save Privacy Settings
                </button>
                {responseMessage.message && (

                    <h2 className={responseMessage.status === 200 ? "green" : "red"} style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>
                        {responseMessage.message}
                    </h2>
                )}

                <h2 style={{ marginTop: "20px", marginBottom: "-10px" }}>Blocked Accounts</h2>
                
                <div className="menuList" id="overflow" style={{ paddingInline: "0" }}>
                    {blockedUsers.map((user, index) => (
                        <div className="listItem" key={index}>
                            <div className="activeUserCard">
                                <div className="avatarWrapper">
                                    {!user.photoBase64 ? 
                                        (<User />) : (
                                            <img 
                                                src={user.photoBase64.startsWith("data:") ? user.photoBase64 : `data:image/png;base64,${user.photoBase64}`} 
                                                alt="User avatar"
                                            />
                                        )}
                                </div>
                                <h2>{user.username}</h2>
                            </div>
                            
                            <button title={`Unblock ${user.username}`} onClick={() => {
                                unblockUser(user.username).then((result) => {
                                    if (result === true) 
                                        setBlockedUsers(blockedUsers.filter(u => u.username !== user.username)) 
                                })
                            }}>
                                <BlockUser className="contactOptionsBtn"/>
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}