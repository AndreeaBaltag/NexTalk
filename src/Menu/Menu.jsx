<<<<<<< HEAD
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
    const { theme, toggleTheme } = useTheme()

    return (
        <div id="menu">
            <NavLink to="/settings"> <User /> </NavLink>
            
            <div id="menuCenter">
                <NavLink to="/"><Chat /></NavLink>
                <NavLink to="/saved"><Bookmark /></NavLink>
                <NavLink to="/calls"><Phone /></NavLink>
                <NavLink to="/contacts"><Contacts /></NavLink>
            </div>

            {theme === "dark" ? (
                <Sun id="theme-toggle" type="sun" onClick={() => toggleTheme()} />
            ) : (
                <Moon id="theme-toggle" type="moon" onClick={() => toggleTheme()} />
            )}
        </div>
    )
=======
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
    const { theme, toggleTheme } = useTheme()

    return (
        <div id="menu">
            <NavLink to="/settings"> <User /> </NavLink>
            
            <div id="menuCenter">
                <NavLink to="/"><Chat /></NavLink>
                <NavLink to="/saved"><Bookmark /></NavLink>
                <NavLink to="/calls"><Phone /></NavLink>
                <NavLink to="/contacts"><Contacts /></NavLink>
            </div>

            {theme === "dark" ? (
                <Sun id="theme-toggle" type="sun" onClick={() => toggleTheme()} />
            ) : (
                <Moon id="theme-toggle" type="moon" onClick={() => toggleTheme()} />
            )}
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}