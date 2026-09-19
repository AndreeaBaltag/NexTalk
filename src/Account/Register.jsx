<<<<<<< HEAD
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Phone from "../assets/icons/Calls.svg?react"
import User from "../assets/icons/User.svg?react"

import "./Account.css"

export default function Register() {
    const [errorMessage, setErrorMessage] = useState("")
    const [registerCredentials, setRegisterCredentials] = useState({})
    const navigate = useNavigate()

    const { themePreferences } = useTheme()
    
    const handleChange = (e) => {
        setRegisterCredentials({ ...registerCredentials, [e.target.name]: e.target.value })
    }

    const register = async () => {
        if (registerCredentials.password !== registerCredentials.confirmPassword) {
            setErrorMessage("Passwords do not match")
            return
        }

        const { confirmPassword, ...payload } = registerCredentials

        let response = await customFetch("https://192.168.1.185:3000/api/auth/register", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        })

        let data = await response.json()
        setErrorMessage(data.message)

        if (response.status === 201 || data.status === 201) 
            setTimeout(() => {navigate("/login")}, 2000)
    }

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground}`}>
            <div className="chat-content">
                <div className="formContainer">
                    <h1 className="cursive">Create an account</h1>

                    <div className="fields">
                        <div className="field">
                            <User />
                            <input 
                                type="text" placeholder="Username"
                                name="username" value={registerCredentials.username || ""}
                                pattern="[a-zA-Z0-9]+" maxLength="25" required
                                title="Must contain letters and numbers"
                                onBeforeInput={(e) => {
                                    if (!/[a-zA-Z0-9]/.test(e.data)) 
                                        e.preventDefault()
                                }} 
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Email />
                            <input type="email" placeholder="Email address" 
                                name="email" value={registerCredentials.email || ""}
                                maxLength="50" required
                                pattern="[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$"
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Phone />
                            <input type="tel" placeholder="Phone number" 
                                minLength="10" maxLength="15" required
                                name="phone_number" value={registerCredentials.phone_number || ""}
                                pattern="[0-9+]+"
                                onChange={handleChange}
                                onBeforeInput={(e) => {
                                    if (!/[0-9+]/.test(e.data)) 
                                        e.preventDefault()
                                }}
                            />
                        </div>

                        <div className="field">
                            <Password />
                            <input type="password" placeholder="Password"
                                required maxLength="25"
                                name="password" value={registerCredentials.password || ""}
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Password />
                            <input type="password" placeholder="Confirm password"
                                required maxLength="25"
                                name="confirmPassword" value={registerCredentials.confirmPassword || ""}
                                onChange={handleChange} 
                            />
                        </div>
                    </div>

                    <button onClick={register} type="button">Register</button>

                    {errorMessage && <h2 style={{color: errorMessage === "user registered successfully" ? "rgb(0, 200, 83)" : "red"}}>
                        {errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1)}
                    </h2>}

                    <Link to="/login">Log into your account</Link>
                </div>
            </div>
        </div>
    )
=======
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { customFetch, useTheme } from "../Contexts.jsx"

import Email from "../assets/icons/Email.svg?react"
import Password from "../assets/icons/Password.svg?react"
import Phone from "../assets/icons/Calls.svg?react"
import User from "../assets/icons/User.svg?react"

import "./Account.css"

export default function Register() {
    const [errorMessage, setErrorMessage] = useState("")
    const [registerCredentials, setRegisterCredentials] = useState({})
    const navigate = useNavigate()

    const { themePreferences } = useTheme()
    
    const handleChange = (e) => {
        setRegisterCredentials({ ...registerCredentials, [e.target.name]: e.target.value.trim() })
    }

    const handleKeyDown = (e) => { if (e.key === "Enter") register() }

    const register = async () => {
        if (!registerCredentials.email || !registerCredentials.username || !registerCredentials.phone_number ||
        !registerCredentials.password || !registerCredentials.confirmPassword) {
                setErrorMessage("Please fill out all the fields")
                return
            }

        if (registerCredentials.password !== registerCredentials.confirmPassword) {
            setErrorMessage("Passwords do not match")
            return
        }

        setRegisterCredentials({ ...registerCredentials, email: registerCredentials.email.trim().toLowerCase()})
        const emailRegex = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/
        if (!emailRegex.test(registerCredentials.email)) {
            setErrorMessage("Please enter a valid email format")
            return
        }

        const { confirmPassword, ...payload } = registerCredentials

        let response = await customFetch("https://192.168.1.176:3000/api/auth/register", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        })

        let data = await response.json()
        setErrorMessage(data.message)

        if (response.status === 201 || data.status === 201) 
            setTimeout(() => {navigate("/login")}, 2000)
    }

    return (
        <div className={`container-style ${themePreferences.defaultPatternBackground}`}>
            <div className="chat-content">
                <div className="formContainer" onKeyDown={handleKeyDown}>
                    <h1 className="cursive">Create an account</h1>

                    <div className="fields">
                        <div className="field">
                            <User />
                            <input 
                                type="text" placeholder="Username"
                                name="username" value={registerCredentials.username || ""}
                                pattern="[a-zA-Z0-9]+" maxLength="25" required
                                title="Must contain letters and numbers"
                                onBeforeInput={(e) => {
                                    if (!/[a-zA-Z0-9]/.test(e.data)) 
                                        e.preventDefault()
                                }} 
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Email />
                            <input type="email" placeholder="Email address" 
                                name="email" value={registerCredentials.email || ""}
                                maxLength="50" required
                                pattern="[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$"
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Phone />
                            <input type="tel" placeholder="Phone number" 
                                minLength="10" maxLength="15" required
                                name="phone_number" value={registerCredentials.phone_number || ""}
                                pattern="[0-9+]+"
                                onChange={handleChange}
                                onBeforeInput={(e) => {
                                    if (!/[0-9+]/.test(e.data)) 
                                        e.preventDefault()
                                }}
                            />
                        </div>

                        <div className="field">
                            <Password />
                            <input type="password" placeholder="Password"
                                required maxLength="25"
                                name="password" value={registerCredentials.password || ""}
                                onChange={handleChange} 
                            />
                        </div>

                        <div className="field">
                            <Password />
                            <input type="password" placeholder="Confirm password"
                                required maxLength="25"
                                name="confirmPassword" value={registerCredentials.confirmPassword || ""}
                                onChange={handleChange} 
                            />
                        </div>
                    </div>

                    <button onClick={register} type="button">Register</button>

                    {errorMessage && <h2 style={{color: errorMessage === "user registered successfully" ? "rgb(0, 200, 83)" : "rgb(255, 67, 67)"}}>
                        {errorMessage.charAt(0).toLocaleUpperCase() + errorMessage.slice(1)}
                    </h2>}

                    <Link to="/login">Log into your account</Link>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}