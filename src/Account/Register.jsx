import { useState, useEffect, useRef } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"
import { PATTERNS, LIMITS, FILTERS, validateRegister, readJson } from "./FormUtils.js"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Phone from "../assets/icons/Calls.svg?react"
import User from "../assets/icons/User.svg?react"

import "./Account.css"

export default function Register() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const [message, setMessage] = useState({ text: "", ok: false })
    const [registerCredentials, setRegisterCredentials] = useState({
        username: "", email: "", phone_number: "", password: "", confirmPassword: ""
    })
    const [busy, setBusy] = useState(false)

    const navigate = useNavigate()
    const redirectTimer = useRef(null)
    useEffect(() => () => clearTimeout(redirectTimer.current), [])

    const { themePreferences } = useTheme()
    
    const handleChange = (e) => {
        const { name, value } = e.target
        setRegisterCredentials(prev => ({ ...prev, [name]: FILTERS[name] ? FILTERS[name](value) : value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (busy) return

        const username = registerCredentials.username.trim()
        const email = registerCredentials.email.trim().toLowerCase()
        const phone_number = registerCredentials.phone_number.trim()
        const { password, confirmPassword } = registerCredentials

        const validationError = validateRegister({ username, email, phone_number, password, confirmPassword })
        if (validationError) {
            setMessage({ text: validationError, ok: false })
            return
        }

        setBusy(true)
        setMessage({ text: "", ok: false })

        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/auth/register`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username, email, phone_number, password })
            })

            const data = await readJson(result)

            if (result.ok) {
                setMessage({ text: data.message || "Account created", ok: true })
                redirectTimer.current = setTimeout(() => navigate("/login"), 2000)
            } else setMessage({ text: data.message || "Registration failed", ok: false })
        } catch {
            setMessage({ text: "Server connection error", ok: false })
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground || "bg1"}`}>
            <div className="chat-content">
                <form className="formContainer" onSubmit={handleSubmit}>
                    <h1 className="cursive">Create an account</h1>

                    <div className="fields">
                        <div className="field">
                            <User />
                            <input 
                                type="text" placeholder="Username"
                                name="username" value={registerCredentials.username}
                                pattern={PATTERNS.username} 
                                minLength="8" maxLength="20" required
                                title="8-20 letters or digits"
                                autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck="false"
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Email />
                            <input type="email" placeholder="Email address" 
                                name="email" value={registerCredentials.email}
                                maxLength={LIMITS.emailMax} required
                                pattern={PATTERNS.email} title="Enter a valid email address"
                                autoComplete="email" autoCapitalize="none" spellCheck="false"
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Phone />
                            <input type="tel" placeholder="Phone number" 
                                minLength="10" maxLength="15" required
                                name="phone_number" value={registerCredentials.phone_number}
                                pattern={PATTERNS.phone} title="10-14 digits, optionally starting with +"
                                autoComplete="tel"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="field">
                            <Password />
                            <input type="password" placeholder="Password"
                                required minLength={LIMITS.passwordMin} maxLength={LIMITS.passwordMax}
                                name="password" value={registerCredentials.password}
                                autoComplete="new-password"
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Password />
                            <input type="password" placeholder="Confirm password"
                                required minLength={LIMITS.passwordMin} maxLength={LIMITS.passwordMax}
                                name="confirmPassword" value={registerCredentials.confirmPassword}
                                autoComplete="new-password"
                                onChange={handleChange} 
                            />
                        </div>
                        
                        <button type="submit" disabled={busy} title="Register">
                            {busy ? "Creating account..." : "Register"}
                        </button>
                    </div>

                    {message.text && <h2 className={message.ok ? "green" : "red"}>
                        {message.text.charAt(0).toLocaleUpperCase() + message.text.slice(1)}
                    </h2>}

                    <Link to="/login">Log into your account</Link>
                </form>
            </div>
        </div>
    )
}