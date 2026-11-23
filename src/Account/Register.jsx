import { useState, useEffect, useRef, useId } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"
import { PATTERNS, LIMITS, FILTERS, validateRegister, readJson } from "./FormUtils.js"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Phone from "../assets/icons/Calls.svg?react"
import User from "../assets/icons/User.svg?react"
import Seen from "../assets/icons/Seen.svg?react"

import "./Account.css"

export default function Register() {
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const headingId = useId()
    const usernameId = useId()
    const emailId = useId()
    const phoneId = useId()
    const passwordId = useId()
    const confirmPasswordId = useId()

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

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
        if (validationError) return setMessage({ text: validationError, ok: false })

        setBusy(true)
        setMessage({ text: "", ok: false })

        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username, email, phone_number, password })
            })

            const data = await readJson(result)

            if (result.ok) {
                setMessage({ text: data.message || "Account created", ok: true })
                clearTimeout(redirectTimer.current)
                redirectTimer.current = setTimeout(() => navigate("/login"), 2000)
            } else setMessage({ text: data.message || "Registration failed", ok: false })
        } catch {
            setMessage({ text: "Server connection error", ok: false })
        } finally { setBusy(false) }
    }

    const hasError = Boolean(message.text && !message.ok)

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground || "bg1"}`}>
            <div className="chat-content">
                <form className="formContainer" onSubmit={handleSubmit} aria-labelledby={headingId}>
                    <h1 id={headingId} className="cursive">Create an account</h1>

                    <div className="fields">
                        <div className="field">
                            <label htmlFor={usernameId} hidden>Username</label>
                            <User aria-hidden="true" />
                            <input
                                id={usernameId} type="text" placeholder="Username" name="username"
                                value={registerCredentials.username} pattern={PATTERNS.username}
                                minLength={8} maxLength={20} required
                                inputMode="text" enterKeyHint="next"
                                autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck="false"
                                aria-invalid={hasError}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="field">
                            <label htmlFor={emailId} hidden>Email address</label>
                            <Email aria-hidden="true" />
                            <input
                                id={emailId} type="email" placeholder="Email address" name="email"
                                value={registerCredentials.email} maxLength={LIMITS.emailMax} required
                                pattern={PATTERNS.email} inputMode="email"
                                enterKeyHint="next" autoComplete="email" autoCapitalize="none" pellCheck="false"
                                aria-invalid={hasError}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="field">
                            <label htmlFor={phoneId} hidden>Phone number</label>
                            <Phone aria-hidden="true" />
                            <input
                                id={phoneId} type="tel" placeholder="Phone number" name="phone_number"
                                value={registerCredentials.phone_number} minLength={10} maxLength={15}
                                required pattern={PATTERNS.phone}
                                inputMode="tel" enterKeyHint="next" autoComplete="tel"
                                aria-invalid={hasError}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="field">
                            <label htmlFor={passwordId} className="visually-hidden">Password</label>
                            <Password aria-hidden="true" />
                            <input
                                id={passwordId}
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                name="password"
                                value={registerCredentials.password}
                                required
                                minLength={LIMITS.passwordMin}
                                maxLength={LIMITS.passwordMax}
                                enterKeyHint="next"
                                autoComplete="new-password"
                                aria-invalid={hasError}
                                onChange={handleChange}
                            />
                            <button
                                type="button"
                                className="togglePasswordBtn"
                                aria-pressed={showPassword}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowPassword(prev => !prev)}
                            >
                                <Seen aria-hidden="true" />
                            </button>
                        </div>

                        <div className="field">
                            <label htmlFor={confirmPasswordId} className="visually-hidden">Confirm password</label>
                            <Password aria-hidden="true" />
                            <input
                                id={confirmPasswordId}
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirm password"
                                name="confirmPassword"
                                value={registerCredentials.confirmPassword}
                                required
                                minLength={LIMITS.passwordMin}
                                maxLength={LIMITS.passwordMax}
                                enterKeyHint="done"
                                autoComplete="new-password"
                                aria-invalid={hasError}
                                onChange={handleChange}
                            />
                            <button
                                type="button"
                                className="togglePasswordBtn"
                                aria-pressed={showConfirmPassword}
                                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                onClick={() => setShowConfirmPassword(prev => !prev)}
                            >
                                <Seen aria-hidden="true" />
                            </button>
                        </div>

                        <button type="submit" disabled={busy}>
                            {busy ? "Creating account..." : "Register"}
                        </button>
                    </div>

                    <p role="status" aria-live="polite" className={message.ok ? "green" : "red"}>
                        {message.text ? message.text.charAt(0).toLocaleUpperCase() + message.text.slice(1) : ""}
                    </p>

                    <Link to="/login">Log into your account</Link>
                </form>
            </div>
        </div>
    )
}