<<<<<<< HEAD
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
=======
import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../../Contexts.jsx"

import Check from "../../assets/icons/Check.svg?react"

import "../Account.css"

export default function Account() {
    const navigate = useNavigate()
    const { setUserInfo, setIsLogged } = useTheme()

    const [profileData, setProfileData] = useState({
        password: "",
        confirmPassword: "",
        deleteAccountPassword: ""
    })
    const [passwordErrorMessage, setPasswordErrorMessage] = useState({ status: 0, message: "" })
    const [deleteErrorMessage, setDeleteErrorMessage] = useState({ status: 0, message: "" })

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value.trim() })
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") handleChangePassword() }

    const handleChangePassword = async () => {
        if (!profileData.password || !profileData.confirmPassword) {
            setPasswordErrorMessage({ status: 400, message: "Please fill out all the fields" })
            return
        }

        if (profileData.password !== profileData.confirmPassword) {
            setPasswordErrorMessage({ status: 400, message: "Passwords do not match" })
            return
        }

        try {
            let response = await customFetch("https://192.168.1.176:3000/api/user/change_password", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    password: profileData.password,
                    confirmPassword: profileData.confirmPassword
                })
            })

            let data = await response.json()

            if (response.ok) {
                setPasswordErrorMessage({ status: 200, message: "" })
                setProfileData(prev => ({ ...prev, password: "", confirmPassword: "" }))
                setTimeout(() => { setPasswordErrorMessage({ status: 0, message: "" }) }, 4000)
            } else setPasswordErrorMessage({ status: response.status, message: data.message || "Failed to change password" })
            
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
            let response = await customFetch("https://192.168.1.176:3000/api/user/delete_account", {
                method: "DELETE",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ password: profileData.deleteAccountPassword })
            })

            let data = await response.json()

            if (response.ok) {
                await customFetch("https://192.168.1.176:3000/api/auth/logout", {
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
                            type="password" name="password"
                            value={profileData.password}
                            onChange={handleChange} 
                            placeholder="New password" maxLength="25"
                        />
                        {passwordErrorMessage.status === 200 && <Check style={{ color: "rgb(0, 200, 83)" }} />}
                    </div>
                    
                    <div className="inputWrapper">
                        <input 
                            type="password" name="confirmPassword"
                            value={profileData.confirmPassword}
                            onChange={handleChange} 
                            placeholder="Confirm password" maxLength="25"
                        />
                        {passwordErrorMessage.status === 200 && <Check style={{ color: "rgb(0, 200, 83)" }} />}
                    </div>

                    {passwordErrorMessage.status !== 200 && passwordErrorMessage.message && (
                        <h2 style={{ color: "rgb(255, 67, 67)", fontSize: "14px", marginTop: "5px" }}>
                            {passwordErrorMessage.message}
                        </h2>
                    )}
                </div>

                <button className="saveProfileBtn" style={{ marginTop: "0" }} onClick={handleChangePassword}>
                    Save
                </button>

                <h2>Your statistics</h2>
                
                <div id="profileStatistics">
                    <h3>Messages sent: <span style={{ fontWeight: "300", marginLeft: "5px" }}>3</span></h3>
                    <h3>Messages received: <span style={{ fontWeight: "300", marginLeft: "5px" }}>4</span></h3>
                    <h3>Reacted to messages: <span style={{ fontWeight: "300", marginLeft: "5px" }}>5</span></h3>
                    <h3>Reactions received: <span style={{ fontWeight: "300", marginLeft: "5px" }}>6</span></h3>
                    <h3>Contacts: <span style={{ fontWeight: "300", marginLeft: "5px" }}>2</span></h3>
                    <h3>Chats most with: <span style={{ fontWeight: "300", marginLeft: "5px" }}>Gigel calu (@gigelcalu)</span></h3>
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

                    <button className="saveProfileBtn" onClick={handleDeleteAccount}>
                        Delete Account
                    </button>

                    {deleteErrorMessage.message && (
                        <h2 style={{ color: "rgb(255, 67, 67)", fontSize: "14px", marginTop: "5px" }}>
                            {deleteErrorMessage.message}
                        </h2>
                    )}
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}