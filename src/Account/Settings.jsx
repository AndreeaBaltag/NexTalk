<<<<<<< HEAD
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

import { useTheme, customFetch } from '../Contexts.jsx'

import Account from "./Settings/Account.jsx"
import Conversations from "./Settings/Conversations.jsx"
import Notifications from "./Settings/Notifications.jsx"
import Privacy from "./Settings/Privacy.jsx"
import Profile from "./Settings/Profile.jsx"

import AboutIcon from "../assets/icons/About.svg?react"
import Chat from "../assets/icons/Chat.svg?react"
import Logout from "../assets/icons/Logout.svg?react"
import Notification from "../assets/icons/Notification.svg?react"
import User from "../assets/icons/User.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Seen from "../assets/icons/Seen.svg?react"

import "./Account.css"

export default function Settings() {
    const { isLogged, setIsLogged } = useTheme() 
    const navigate = useNavigate()

    useEffect(() => {
        if (isLogged === false) navigate("/login")
    }, [navigate])
    
    const { userInfo } = useTheme()
    const [openPage, setOpenPage] = useState("")

    const logout = async () => {
        let response = await customFetch("https://192.168.1.185:3000/api/auth/logout", {
            method: "DELETE",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
        })

        let data = await response.json()
        if (data.status === 200 || response.status === 200) {
            setIsLogged(false)
            localStorage.removeItem("isLogged")
            navigate("/login")
        }
}

    const renderSubPage = () => {
        switch(openPage) {
            case "profile": return <Profile />
            case "account": return <Account />
            case "privacy": return <Privacy />
            case "conversations": return <Conversations />
            case "notifications": return <Notifications />
            default: return null
        }
    }

    return (
        <div className={`settingsWrapper ${openPage !== "" ? "page-open" : ""}`}>
            
            <div className="conversationList">
                <h1 className="cursive" style={{ marginLeft: "65px" }}>
                    {userInfo.username}
                </h1>

                <div className="menuList settingsList">
                    <div className={`listItem ${openPage === "profile" ? "active" : ""}`} onClick={() => setOpenPage("profile")}>
                        <div className="activeUserCard"><User /><h2>Profile</h2></div>
                        <p className="lastMessage">Name, Photo, Description</p>
                    </div>

                    <div className={`listItem ${openPage === "account" ? "active" : ""}`} onClick={() => setOpenPage("account")}>
                        <div className="activeUserCard"><Password /><h2>Account</h2></div>
                        <p className="lastMessage">Password, Delete account, Statistics</p>
                    </div>

                    <div className={`listItem ${openPage === "privacy" ? "active" : ""}`} onClick={() => setOpenPage("privacy")}>
                        <div className="activeUserCard"><Seen /><h2>Privacy</h2></div>
                        <p className="lastMessage">Public info, Blocked accounts</p>
                    </div>

                    <div className={`listItem ${openPage === "conversations" ? "active" : ""}`} onClick={() => setOpenPage("conversations")}>
                        <div className="activeUserCard"><Chat /><h2>Chats</h2></div>
                        <p className="lastMessage">Chat themes, New chats</p>
                    </div>

                    <div className={`listItem ${openPage === "notifications" ? "active" : ""}`} onClick={() => setOpenPage("notifications")}>
                        <div className="activeUserCard"><Notification /><h2>Notifications</h2></div>
                        <p className="lastMessage">Messages, Calls, Sounds</p>
                    </div>

                    <div className="listItem" onClick={() => logout()}>
                        <div className="activeUserCard">
                            <Logout style={{ marginTop: "3px", color: "rgb(255, 67, 67)" }} />
                            <h2 style={{ color: "rgb(255, 67, 67)" }}>Log out</h2>
                        </div>
                    </div>
                </div>
            </div>

            <div className="settingsPageWrapper">
                {openPage !== "" && (
                    <div className="mobileBackBtn" onClick={() => setOpenPage("")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6"/>
                        </svg>
                        <span>Back</span>
                    </div>
                )}
                {renderSubPage()}
            </div>
            
        </div>
    )
=======
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

import { useTheme, customFetch } from '../Contexts.jsx'

import Account from "./Settings/Account.jsx"
import Conversations from "./Settings/Conversations.jsx"
import Notifications from "./Settings/Notifications.jsx"
import Privacy from "./Settings/Privacy.jsx"
import Profile from "./Settings/Profile.jsx"

import AboutIcon from "../assets/icons/About.svg?react"
import Chat from "../assets/icons/Chat.svg?react"
import Logout from "../assets/icons/Logout.svg?react"
import Notification from "../assets/icons/Notification.svg?react"
import User from "../assets/icons/User.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Seen from "../assets/icons/Seen.svg?react"

import "./Account.css"

export default function Settings() {
    const { isLogged, setIsLogged } = useTheme() 
    const navigate = useNavigate()

    useEffect(() => {
        if (isLogged === false) navigate("/login")
    }, [navigate])
    
    const { userInfo } = useTheme()
    const [openPage, setOpenPage] = useState("")

    const logout = async () => {
        let response = await customFetch("https://192.168.1.185:3000/api/auth/logout", {
            method: "DELETE",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
        })

        let data = await response.json()
        if (data.status === 200 || response.status === 200) {
            setIsLogged(false)
            localStorage.removeItem("isLogged")
            navigate("/login")
        }
    }

    const renderSubPage = () => {
        switch(openPage) {
            case "profile": return <Profile />
            case "account": return <Account />
            case "privacy": return <Privacy />
            case "conversations": return <Conversations />
            case "notifications": return <Notifications />
            default: return null
        }
    }

    return (
        <div className={`settingsWrapper ${openPage !== "" ? "page-open" : ""}`}>
            
            <div className="conversationList">
                <h1 className="cursive" style={{ marginLeft: "65px" }}>
                    {userInfo.username}
                </h1>

                <div className="menuList settingsList">
                    <div className={`listItem ${openPage === "profile" ? "active" : ""}`} onClick={() => setOpenPage("profile")}>
                        <div className="activeUserCard"><User /><h2>Profile</h2></div>
                        <p className="lastMessage">Name, Photo, Description</p>
                    </div>

                    <div className={`listItem ${openPage === "account" ? "active" : ""}`} onClick={() => setOpenPage("account")}>
                        <div className="activeUserCard"><Password /><h2>Account</h2></div>
                        <p className="lastMessage">Password, Delete account, Statistics</p>
                    </div>

                    <div className={`listItem ${openPage === "privacy" ? "active" : ""}`} onClick={() => setOpenPage("privacy")}>
                        <div className="activeUserCard"><Seen /><h2>Privacy</h2></div>
                        <p className="lastMessage">Public info, Blocked accounts</p>
                    </div>

                    <div className={`listItem ${openPage === "conversations" ? "active" : ""}`} onClick={() => setOpenPage("conversations")}>
                        <div className="activeUserCard"><Chat /><h2>Chats</h2></div>
                        <p className="lastMessage">Chat themes, New chats</p>
                    </div>

                    <div className={`listItem ${openPage === "notifications" ? "active" : ""}`} onClick={() => setOpenPage("notifications")}>
                        <div className="activeUserCard"><Notification /><h2>Notifications</h2></div>
                        <p className="lastMessage">Messages, Calls, Sounds</p>
                    </div>

                    <div className="listItem" onClick={() => logout()}>
                        <div className="activeUserCard">
                            <Logout style={{ marginTop: "3px", color: "rgb(255, 67, 67)" }} />
                            <h2 style={{ color: "rgb(255, 67, 67)" }}>Log out</h2>
                        </div>
                    </div>
                </div>
            </div>

            <div className="settingsPageWrapper">
                {openPage !== "" && (
                    <div className="mobileBackBtn" onClick={() => setOpenPage("")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6"/>
                        </svg>
                        <span>Back</span>
                    </div>
                )}
                {renderSubPage()}
            </div>
            
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}