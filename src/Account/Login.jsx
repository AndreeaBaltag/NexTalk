<<<<<<< HEAD
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"

import "./Account.css"

export default function Login() {    
    const [loginCredentials, setloginCredentials] = useState({})
    const [errorMessage, setErrorMessage] = useState("")
    
    const navigate = useNavigate()
    useEffect(() => {
        if (localStorage.getItem("isLogged")) navigate("/")
    }, [navigate])

    const { setIsLogged, themePreferences } = useTheme()

    const handleChange = (e) => {
        setloginCredentials({ ...loginCredentials, [e.target.name]: e.target.value })
    }

    const login = async () => {
        if (!loginCredentials.email || !loginCredentials.password) {
            setErrorMessage("Please fill out all the fields")
            return
        }

        let response = await customFetch("https://192.168.1.185:3000/api/auth/login", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(loginCredentials)
        })

        let data = await response.json()
        setErrorMessage(data.message)

        if (response.status === 200 || data.status === 200) {
            setIsLogged("true")
            navigate("/")                 
        } 
    }

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground}`}>
            <div className="chat-content">
                <div className="formContainer">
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
                                required maxLength="25"
                                name="password" value={loginCredentials.password || ""}
                                onChange={handleChange} 
                            />
                        </div>
                    </div>

                    <button type="button" onClick={() => login()}>Login</button>

                    {errorMessage && <h2 style={{color: errorMessage === "login successful" ? "rgb(0, 200, 83)" : "rgb(255, 67, 67)"}}>
                        {errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1)}
                    </h2>}

                    <Link to="/register">Create account</Link>
                </div>
            </div>
        </div>
    )
=======
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"

import "./Account.css"

export default function Login() {    
    const [loginCredentials, setloginCredentials] = useState({})
    const [errorMessage, setErrorMessage] = useState("")
    
    const navigate = useNavigate()
    useEffect(() => {
        if (localStorage.getItem("isLogged")) navigate("/")
    }, [navigate])

    const { setIsLogged, themePreferences } = useTheme()

    const handleChange = (e) => {
        setloginCredentials({ ...loginCredentials, [e.target.name]: e.target.value })
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") login() }

    const login = async () => {
        const rawEmail = loginCredentials.email || "".trim().toLowerCase()
        const rawPassword = loginCredentials.password || "".trim()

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

        let response = await customFetch("https://192.168.1.176:3000/api/auth/login", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        let data = await response.json()
        setErrorMessage(data.message)

        if (response.status === 200 || data.status === 200) {
            setIsLogged("true")
            navigate("/")                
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
                                required maxLength="25"
                                name="password" value={loginCredentials.password || ""}
                                onChange={handleChange} 
                            />
                        </div>
                    </div>

                    <button type="button" onClick={() => login()}>Login</button>

                    {errorMessage && <h2 style={{color: errorMessage === "login successful" ? "rgb(0, 200, 83)" : "rgb(255, 67, 67)"}}>
                        {errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1)}
                    </h2>}

                    <Link to="/register">Create account</Link>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}