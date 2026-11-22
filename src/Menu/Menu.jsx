import { useTheme } from "../Contexts.jsx"
import { NavLink } from "react-router-dom"

import Bookmark from "../assets/icons/Bookmark.svg?react"
import Chat from "../assets/icons/ChatFull.svg?react"
import Contacts from "../assets/icons/Friends.svg?react"
import Moon from "../assets/icons/DarkTheme.svg?react"
import Phone from "../assets/icons/Calls.svg?react"
import Sun from "../assets/icons/LightTheme.svg?react"
import User from "../assets/icons/User.svg?react"

import "./Menu.css"

export default function Menu() {
    const { theme, toggleTheme, userInfo } = useTheme()
    const isDark = theme === "dark"

    return (
        <nav id="menu" aria-label="Main">
            <NavLink to="/settings" aria-label="Settings">
                {userInfo.profile_photo ? (
                    <img src={userInfo.profile_photo} alt="" />
                ) : (
                    <User aria-hidden="true" />
                )}
            </NavLink>

            <div id="menuCenter">
                <NavLink to="/" aria-label="Chats">
                    <Chat aria-hidden="true" />
                </NavLink>

                <NavLink to="/saved" aria-label="Saved messages">
                    <Bookmark aria-hidden="true" />
                </NavLink>

                <NavLink to="/calls" aria-label="Calls">
                    <Phone aria-hidden="true" />
                </NavLink>

                <NavLink to="/contacts" aria-label="Contacts">
                    <Contacts aria-hidden="true" />
                </NavLink>
            </div>

            <button
                type="button" id="theme-toggle"
                data-theme={isDark ? "sun" : "moon"}
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                aria-pressed={isDark} onClick={toggleTheme}
            >
                {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </button>
        </nav>
    )
}