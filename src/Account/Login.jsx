import { useState, useEffect, useId } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"

import { PATTERNS, LIMITS, FILTERS, validateLogin, readJson } from "./FormUtils.js"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"

import "./Account.css"

export default function Login() {    
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const emailId = useId()
    const emailHintId = useId()
    const passwordId = useId()

    const [loginCredentials, setLoginCredentials] = useState({ email: "", password: "" })
    const [showPassword, setShowPassword] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [busy, setBusy] = useState(false)
    
    const navigate = useNavigate()
    useEffect(() => {
        if (localStorage.getItem("isLogged")) navigate("/")
    }, [navigate])

    const { setIsLogged, themePreferences } = useTheme()

    const handleChange = (e) => {
        const { name, value } = e.target
        setLoginCredentials(prev => ({ ...prev, [name]: FILTERS[name] ? FILTERS[name](value) : value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (busy) return

        const email = loginCredentials.email.trim().toLowerCase()
        const password = loginCredentials.password 

        const validationError = validateLogin({ email, password })
        if (validationError) return setErrorMessage(validationError) 
        
        setBusy(true)
        setErrorMessage("")

        try {
            const result = await customFetch(`https://${KEY_PATH}:3000/api/auth/login`, {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password })
            })

            const data = await readJson(result)

            if (result.ok) {
                localStorage.setItem("isLogged", "true")
                setIsLogged("true")
                navigate("/")
            } else setErrorMessage(data.message || "Login failed")
        } catch {
            setErrorMessage("Server connection error")
        } finally {setBusy(false)}
    }

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground || "bg1"}`}>
            <div className="chat-content">
                <form className="formContainer" onSubmit={handleSubmit} aria-labelledby="login-heading">
                    <h1 id="login-heading" className="cursive">Welcome back!</h1>

                    <div className="fields">
                        <div className="field">
                            <label htmlFor={emailId} hidden>Email</label>
                            <Email />
                            
                            <input
                                    id={emailId} type="email" name="email"
                                    placeholder="Email"
                                    value={loginCredentials.email}
                                    maxLength={LIMITS.emailMax} required
                                    pattern={PATTERNS.email}
                                    inputMode="email" enterKeyHint="next"
                                    autoComplete="email" autoCapitalize="none" spellCheck="false"
                                    aria-describedby={emailHintId}
                                    aria-invalid={Boolean(errorMessage)}
                                    onChange={handleChange}
                                />
                        </div>

                        <div className="field">
                            <Password aria-hidden="true"/>
                            <label htmlFor={passwordId} hidden>Password</label>

                            <input
                                id={passwordId} type={showPassword ? "text" : "password"} name="password"
                                placeholder="Password"
                                value={loginCredentials.password} required maxLength={LIMITS.passwordMax}
                                enterKeyHint="done" autoComplete="current-password"
                                aria-invalid={Boolean(errorMessage)}
                                onChange={handleChange}
                            />
                        </div>
                    
                        <button type="submit" disabled={busy} title="Login">
                            {busy ? "Logging in..." : "Login"}
                        </button>
                    </div>

                    {<p role="alert" aria-live="assertive" className="red">
                        {errorMessage ? errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1) : ""}
                    </p>}

                    <Link to="/register">Create account</Link>
                </form>
            </div>
        </div>
    )
}