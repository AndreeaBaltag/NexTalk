<<<<<<< HEAD
import { createContext, useContext, useState, useEffect } from 'react'

const GeneralUserContext = createContext()

export const customFetch = async (url, options = {}) => {
    const fetchOptions = {
        ...options,
        credentials: 'include' 
    }

    const doFetch = () => fetch(url, fetchOptions)

    try {
        let response = await doFetch()

        if (response.status === 401 && !url.includes('/api/auth/login') && !url.includes('/api/auth/register')) {
            await new Promise(resolve => setTimeout(resolve, 1000))
            response = await doFetch()

            if (response.status === 401) {
                localStorage.removeItem("isLogged")
                window.location.href = "/login" 
                return Promise.reject("Unauthorized - Session expired")
            }
        }

        return response
    } catch (error) {
        console.error("Network error:", error)
        throw error
    }
}

const getLoggedUserData = async () => {
    let response = await customFetch("https://192.168.1.185:3000/api/user/get_user_context", {
        method: "GET",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
    }) 
    
    if (!response.ok) {
        console.error("Server error:", response.status)
        return null 
    }
    
    let data = await response.json()
    if (data.status === 200 || data.username) return {
        username: data.username, phone_number: data.phone_number, description: data.description,
        preferences: data.preferences}      
    return null
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") || "light"
    })

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme)
        localStorage.setItem("theme", theme)
    }, [theme])

    const toggleTheme = () => {
        setTheme(theme === "light" ? "dark" : "light")
    }

    const [isLogged, setIsLogged] = useState(() => {
        return localStorage.getItem("isLogged") || null
    })
    const [userInfo, setUserInfo] = useState({username: "", phone_number: "", description: ""})
    const [themePreferences, setThemePreferences] = useState({})

    useEffect(() => {
        if (isLogged == "true") {
            localStorage.setItem("isLogged", "true")
            
            const fetchUserData = async () => {
                const userDataObj = await getLoggedUserData()
                
                if (userDataObj) {
                    setUserInfo({username: userDataObj.username, phone_number: userDataObj.phone_number, description: userDataObj.description})
                    setThemePreferences(userDataObj.preferences || {dataPallette: 1, defaultFont: "font1"})
                } else {
                    setIsLogged(false)
                    localStorage.removeItem("isLogged")
                }
            }
            
            fetchUserData()
        } else localStorage.removeItem("isLogged")
    }, [isLogged])

    return (
        <GeneralUserContext.Provider 
            value={{ theme, toggleTheme, setTheme, themePreferences, setThemePreferences,
            isLogged, setIsLogged, userInfo, setUserInfo }}
        >
            {children}
        </GeneralUserContext.Provider>
    )
}

=======
import { createContext, useContext, useState, useEffect } from 'react'

const GeneralUserContext = createContext()

export const customFetch = async (url, options = {}) => {
    const fetchOptions = {
        ...options,
        credentials: 'include' 
    }

    const doFetch = () => fetch(url, fetchOptions)

    try {
        let response = await doFetch()

        if (response.status === 401 && !url.includes('/api/auth/login') && !url.includes('/api/auth/register')) {
            await new Promise(resolve => setTimeout(resolve, 1000))
            response = await doFetch()

            if (response.status === 401) {
                localStorage.removeItem("isLogged")
                window.location.href = "/login" 
                return Promise.reject("Unauthorized - Session expired")
            }
        }

        return response
    } catch (error) {
        console.error("Network error:", error)
        throw error
    }
}

const getLoggedUserData = async () => {
    let response = await customFetch("https://192.168.1.176:3000/api/user/get_user_context", {
        method: "GET",
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    }) 
    
    if (!response.ok) {
        console.error("Server error:", response.status)
        return null 
    }
    
    let data = await response.json()
    if (data.status === 200 || data.username) return {
        username: data.username, phone_number: data.phone_number, description: data.description,
        preferences: data.preferences,
        notificationPreferences: data.notification_preferences,
        global_conversation_autodelete: data.global_conversation_autodelete,
        global_conversation_autodelete_message: data.global_conversation_autodelete_message,
        new_chat_availability: data.new_chat_availability
    }      
    return null
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") || "light"
    })
    const [themePreferences, setThemePreferences] = useState({})

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme)
        const root = document.getElementById('root')

        if (root) {
            root.setAttribute("data-palette", themePreferences.dataPalette || 1)

            if (themePreferences?.customPaletteEnabled && Array.isArray(themePreferences?.customColors)) 
                themePreferences.customColors.forEach((color, index) => {
                    root.style.setProperty(`--c${index + 1}`, color)
                })
            else 
                ['--c1', '--c2', '--c3', '--c4', '--c5'].forEach(varName => {
                    root.style.removeProperty(varName)
                })
        }
        localStorage.setItem("theme", theme)
    }, [theme, themePreferences])

    const toggleTheme = () => {
        setTheme(theme === "light" ? "dark" : "light")
    }

    const [isLogged, setIsLogged] = useState(() => {
        return localStorage.getItem("isLogged") || null
    })
    const [userInfo, setUserInfo] = useState({username: "", phone_number: "", description: ""})

    useEffect(() => {
        if (isLogged == "true") {
            localStorage.setItem("isLogged", "true")
            
            const fetchUserData = async () => {
                const userDataObj = await getLoggedUserData()
                
                if (userDataObj) {
                    setUserInfo({
                        username: userDataObj.username, phone_number: userDataObj.phone_number, description: userDataObj.description,
                        notificationPreferences: userDataObj.notificationPreferences,
                        global_conversation_autodelete: userDataObj.global_conversation_autodelete,
                        global_conversation_autodelete_message: userDataObj.global_conversation_autodelete_message,
                        new_chat_availability: userDataObj.new_chat_availability
                    })
                    setThemePreferences(userDataObj.preferences || {dataPallette: 1, defaultFont: "font1"})
                } else {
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
            }
            
            fetchUserData()
        } else localStorage.removeItem("isLogged")
    }, [isLogged])

    return (
        <GeneralUserContext.Provider 
            value={{ theme, toggleTheme, setTheme, themePreferences, setThemePreferences,
            isLogged, setIsLogged, userInfo, setUserInfo }}
        >
            {children}
        </GeneralUserContext.Provider>
    )
}

>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
export const useTheme = () => useContext(GeneralUserContext)