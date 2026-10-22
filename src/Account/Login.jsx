import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"

import "./Account.css"

export default function Login() {    
    const KEY_PATH = import.meta.env.VITE_KEY_PATH

    const [loginCredentials, setloginCredentials] = useState({})
    const [errorMessage, setErrorMessage] = useState("")
    
    const navigate = useNavigate()
    useEffect(() => {
        if (localStorage.getItem("isLogged")) navigate("/")
    }, [navigate])

    const { setIsLogged, themePreferences } = useTheme()

    const handleChange = (e) => {
        setloginCredentials({ ...loginCredentials, [e.target.name.trim()]: e.target.value.trim() })
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") login() }

    const login = async () => {
        const rawEmail = (loginCredentials.email || "").trim().toLowerCase()
        const rawPassword = (loginCredentials.password || "").trim()

        if (!rawEmail || !rawPassword) {
            setErrorMessage("Please fill out all the fields")
            return
        }

        const emailRegex = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/
        if (!emailRegex.test(rawEmail)) {
            setErrorMessage("Please enter a valid email format")
            return
        }

        const payload = { email: rawEmail, password: rawPassword }

        let result = await customFetch(`https://${KEY_PATH}:3000/api/auth/login`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        if (result.ok) {
            let data = await result.json()
            setErrorMessage(data.message)
    
            if (result.status === 200 || data.status === "success") {
                localStorage.setItem("isLogged", "true")
                setIsLogged("true")
                navigate("/")                
            }
        }
    }

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground || "bg1"}`}>
            <div className="chat-content">
                <div className="formContainer" onKeyDown={handleKeyDown}>
                    <h1 className="cursive">Welcome back!</h1>

                    <div className="fields">
                        <div className="field">
                            <Email />
                            
                            <input type="email" placeholder="Email" 
                                name="email" value={loginCredentials.email || ""}
                                maxLength="50" required
                                pattern="[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$"
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Password />

                            <input type="password" placeholder="Password"
                                required minLength="8" maxLength="25"
                                name="password" value={loginCredentials.password || ""}
                                onChange={handleChange} 
                            />
                        </div>
                    
                        <button type="button" onClick={() => login()} title="Login">
                            Login
                        </button>
                    </div>


                    {errorMessage && <h2 className={errorMessage === "login successful" ? "green" : "red"}>
                        {errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1)}
                    </h2>}

                    <Link to="/register">Create account</Link>
                </div>
            </div>
        </div>
    )
}