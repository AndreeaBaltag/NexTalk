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

    const [profileData, setProfileData] = useState({})
    const [passwordErrorMessage, setPasswordErrorMessage] = useState({status: 0, message: ""})
    const [deleteErrorMessage, setDeleteErrorMessage] = useState({status: 0, message: ""})

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value })
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") handleChangePassword() }

    const handleChangePassword = async () => {
        let response = await customFetch("https://192.168.1.176:3000/api/user/change_password", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(profileData)
        })

        let data = await response.json()

        if (response.status === 200 || data.status === 200) {
            setPasswordErrorMessage({status: 200, message: ""})
            setTimeout(() => {setPasswordErrorMessage({status: 0, message: ""})}, 4000)
        } else setPasswordErrorMessage({status: data.status, message: data.message})
    }

    const handleDeleteAccount = async () => {
        setDeleteErrorMessage({status: 0, message: ""})

        let response = await customFetch("https://192.168.1.176:3000/api/user/delete_account", {
            method: "DELETE",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({password: profileData.deleteAccountPassword})
        })

        let data = await response.json()
        if (response.status === 200 || data.status === 200) {
            await customFetch("https://192.168.1.176:3000/api/auth/logout", {
                method: "DELETE",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
            }).catch(() => {})

            setDeleteErrorMessage({status: 0, message: ""})
            setUserInfo({username: "", phone_number: "", description: ""})
            localStorage.removeItem("isLogged")
            setIsLogged(false)
            navigate("/login")
        } else setDeleteErrorMessage({status: data.status, message: data.message})
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Account settings</h1>

            <div className="profileFields">
                <div className="profileField" onKeyDown={handleKeyDown}>
                    <label>Change password</label>

                    <div className="inputWrapper">
                        <input 
                            type="text" name="password"
                            onChange={handleChange} 
                            placeholder="New password" maxLength="25"
                        />
                        {passwordErrorMessage.status === 200 && <Check style={{color: "rgb(0, 200, 83)"}}/>}
                    </div>
                    
                    <div className="inputWrapper">
                        <input 
                            type="password" name="confirmPassword"
                            onChange={handleChange} 
                            placeholder="Confirm password" maxLength="25"
                        />
                        {passwordErrorMessage.status === 200 && <Check style={{color: "rgb(0, 200, 83)"}}/>}
                    </div>

                    {passwordErrorMessage.status % 10 != 0 && <h2 style={{color: "rgb(255, 67, 67)"}}>
                        {passwordErrorMessage.message}
                    </h2>}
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

                    {deleteErrorMessage.status % 10 != 0 && <h2 style={{color: "rgb(255, 67, 67)"}}>
                        {deleteErrorMessage.message}
                    </h2>}
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}