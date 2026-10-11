import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../../Contexts.jsx"

import Check from "../../assets/icons/Check.svg?react"

import "../Account.css"

export default function Account() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const navigate = useNavigate()
    const { setUserInfo, setIsLogged } = useTheme()

    const [profileData, setProfileData] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
        deleteAccountPassword: ""
    })
    
    const [passwordErrorMessage, setPasswordErrorMessage] = useState({ status: 0, message: "" })
    const [deleteErrorMessage, setDeleteErrorMessage] = useState({ status: 0, message: "" })

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value })
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") handleChangePassword() }

    const handleChangePassword = async () => {
        if (!profileData.current_password || !profileData.new_password || !profileData.confirm_password) {
            setPasswordErrorMessage({ status: 400, message: "Please fill out all the fields" })
            return
        }

        if (profileData.new_password != profileData.confirm_password) {
            setPasswordErrorMessage({ status: 400, message: "New passwords do not match" })
            return
        }

        if (profileData.current_password == profileData.new_password) {
            setPasswordErrorMessage({ status: 400, message: "New password must be different from current password" })
            return
        }

        try {
            let response = await customFetch(`https://${KEY_PATH}:3000/api/user/password`, {
                method: "PUT",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    current_password: profileData.current_password,
                    new_password: profileData.new_password
                })
            })

            let data = await response.json()

            if (response.ok) {
                setPasswordErrorMessage({ status: 200, message: "Password changed successfully" })
                setProfileData(prev => ({ 
                    ...prev, 
                    current_password: "", 
                    new_password: "", 
                    confirm_password: "" 
                }))
                setTimeout(() => { setPasswordErrorMessage({ status: 0, message: "" }) }, 4000)
            } else {
                console.warn("Eroare de la server:", data)
                setPasswordErrorMessage({ status: response.status, message: data.message || "Failed to change password" })            
            }
        } catch (err) {
            setPasswordErrorMessage({ status: 500, message: "Server connection error" })
        }
    }

    const handleDeleteAccount = async () => {
        if (!profileData.deleteAccountPassword) {
            setDeleteErrorMessage({ status: 400, message: "Please enter your password to confirm deletion" })
            return
        }

        setDeleteErrorMessage({ status: 0, message: "" })

        try {
            let response = await customFetch(`https://${KEY_PATH}:3000/api/auth/delete_account`, {
                method: "DELETE",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ password: profileData.deleteAccountPassword })
            })

            let data = await response.json()

            if (response.ok) {
                await customFetch(`https://${KEY_PATH}:3000/api/auth/logout`, {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                }).catch(() => {})

                setDeleteErrorMessage({ status: 0, message: "" })
                setUserInfo({ username: "", phone_number: "", description: "" })
                localStorage.removeItem("isLogged")
                setIsLogged(false)
                navigate("/login")
            } else setDeleteErrorMessage({ status: response.status, message: data.message || "Failed to delete account" })
        } catch (err) {
            setDeleteErrorMessage({ status: 500, message: "Server connection error" })
        }
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Account settings</h1>

            <div className="profileFields">
                <div className="profileField" onKeyDown={handleKeyDown}>
                    <label>Change password</label>

                    <div className="inputWrapper">
                        <input 
                            type="password" 
                            name="current_password"
                            value={profileData.current_password}
                            onChange={handleChange} 
                            placeholder="Current password" 
                            maxLength="25"
                        />
                    </div>

                    <div className="inputWrapper">
                        <input 
                            type="password" 
                            name="new_password"
                            value={profileData.new_password}
                            onChange={handleChange} 
                            placeholder="New password" 
                            maxLength="25"
                        />
                    </div>

                    <div className="inputWrapper">
                        <input 
                            type="password" 
                            name="confirm_password"
                            value={profileData.confirm_password}
                            onChange={handleChange} 
                            placeholder="Confirm new password" 
                            maxLength="25"
                        />
                        {passwordErrorMessage.status === 200 && <Check className="green" />}
                    </div>
                </div>

                <button className="saveProfileBtn" onClick={handleChangePassword} 
                    style={{marginTop: "-8px"}} title="Save new password">
                    Save
                </button>

                {passwordErrorMessage.status !== 200 && passwordErrorMessage.message && (
                    <h2 className="red" style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>
                        {passwordErrorMessage.message}
                    </h2>
                )}

                <h2>Your statistics</h2>
                
                <div id="profileStatistics">
                    <h3 className="statPair"><span className="statLabel">Messages sent:</span><span className="statValue">3</span></h3>
                    <h3 className="statPair"><span className="statLabel">Messages received:</span><span className="statValue">4</span></h3>
                    <h3 className="statPair"><span className="statLabel">Reacted to messages:</span><span className="statValue">5</span></h3>
                    <h3 className="statPair"><span className="statLabel">Reactions received:</span><span className="statValue">6</span></h3>
                    <h3 className="statFull">Contacts: <span className="statValue">2</span></h3>
                    <h3 className="statFull">Chats most with: <span className="statValue">Gigel calu (@gigelcalu)</span></h3>
                </div>

                <div id="deleteAccount">
                    <div className="profileField">
                        <label>Delete account</label>

                        <div className="inputWrapper">
                            <input 
                                type="password" name="deleteAccountPassword"
                                value={profileData.deleteAccountPassword || ""}
                                onChange={handleChange} 
                                placeholder="Password" maxLength="25"
                            />
                        </div>
                    </div>
                </div>

                <button className="saveProfileBtn" onClick={handleDeleteAccount} 
                    style={{marginTop: "-8px"}} title="Delete account">
                    Delete Account
                </button>

                {deleteErrorMessage.message && (
                    <h2 className="red" style={{ fontSize: "var(--fs-base)", marginTop: "-16px" }}>
                        {deleteErrorMessage.message}
                    </h2>
                )}
            </div>
        </div>
    )
}