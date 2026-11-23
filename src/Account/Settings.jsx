import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"

import { useTheme, customFetch } from "../Contexts.jsx"

import Account from "./Settings/Account.jsx"
import Conversations from "./Settings/Conversations.jsx"
import Notifications from "./Settings/Notifications.jsx"
import Privacy from "./Settings/Privacy.jsx"
import Profile from "./Settings/Profile.jsx"

import Chat from "../assets/icons/Chat.svg?react"
import Logout from "../assets/icons/Logout.svg?react"
import Notification from "../assets/icons/Notification.svg?react"
import User from "../assets/icons/User.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Seen from "../assets/icons/Seen.svg?react"

import "./Account.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const SETTINGS_SECTIONS = [
    { id: "profile", label: "Profile", description: "Name, Photo, Description", Icon: User },
    { id: "account", label: "Account", description: "Password, Delete account, Statistics", Icon: Password },
    { id: "privacy", label: "Privacy", description: "Public info, Blocked accounts", Icon: Seen },
    { id: "conversations", label: "Chats", description: "Chat themes, New chats", Icon: Chat },
    { id: "notifications", label: "Notifications", description: "Messages, Calls, Sounds", Icon: Notification },
]

const logoutAPI = async () => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/auth/logout`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
    })

    const data = await result.json()
    return { ok: result.ok || data.status === 200 }
}

export default function Settings() {
    const { isLogged, setIsLogged, userInfo, setUserInfo, setPrivacyPreferences } = useTheme()
    const [openPage, setOpenPage] = useState("")
    const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 500px)").matches)

    const navButtonRefs = useRef({})
    const backBtnRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (isLogged === false) navigate("/login")
    }, [isLogged, navigate])

    useEffect(() => {
        const mq = window.matchMedia("(max-width: 500px)")
        const onChange = (e) => setIsMobile(e.matches)
        mq.addEventListener("change", onChange)
        return () => mq.removeEventListener("change", onChange)
    }, [])

    const handleOpenPage = (id) => {
        setOpenPage(id)
        if (isMobile) {
            requestAnimationFrame(() => backBtnRef.current?.focus())
        }
    }

    const handleClosePage = () => {
        const previousId = openPage
        setOpenPage("")
        requestAnimationFrame(() => navButtonRefs.current[previousId]?.focus())
    }

    const handleLogout = async () => {
        try {
            const { ok } = await logoutAPI()
            if (ok) {
                setIsLogged(false)
                setUserInfo({})
                setPrivacyPreferences({})
                localStorage.removeItem("isLogged")
                navigate("/login")
            }
        } catch (error) {
            console.error("Logout failed", error)
        }
    }

    const renderSubPage = () => {
        switch (openPage) {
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
            <nav
                aria-label="Settings"
                className="conversationList"
                inert={isMobile && openPage !== ""}
            >
                <p className="cursive settingsUsername">{userInfo.username}</p>

                <ul className="menuList settingsList">
                    {SETTINGS_SECTIONS.map(({ id, label, description, Icon }) => {
                        const isActive = openPage === id
                        return (
                            <li key={id}>
                                <button
                                    ref={(el) => { navButtonRefs.current[id] = el }}
                                    type="button"
                                    aria-current={isActive ? "page" : undefined}
                                    className={`listItem ${isActive ? "active" : ""}`}
                                    onClick={() => handleOpenPage(id)}
                                >
                                    <span className="activeUserCard">
                                        <Icon aria-hidden="true" />
                                        <span className="settingsItemTitle">{label}</span>
                                    </span>
                                    <span className="lastMessage">{description}</span>
                                </button>
                            </li>
                        )
                    })}

                    <button type="button" className="listItem" onClick={handleLogout}>
                        <span className="activeUserCard">
                            <Logout aria-hidden="true" className="logoutIcon red" />
                            <span className="settingsItemTitle red">Log out</span>
                        </span>
                    </button>
                </ul>
            </nav>

            <div className="settingsPageWrapper">
                {openPage !== "" && (
                    <button
                        ref={backBtnRef}
                        type="button"
                        className="mobileBackBtn"
                        onClick={handleClosePage}
                    >
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                        <span>Back</span>
                    </button>
                )}
                {renderSubPage()}
            </div>
        </div>
    )
}