import { createContext, useContext, useState, useEffect } from 'react'
import { configDotenv } from 'dotenv'

const KEY_PATH = import.meta.env.VITE_KEY_PATH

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
    try {
        let response = await customFetch(`https://${KEY_PATH}:3000/api/user/get_user_context`, {
            method: "GET",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        }) 
        
        if (!response.ok) {
            console.error("Eroare de server:", response.status)
            return null 
        }
        let generalData = await response.json(), profilePhotoUrl = ""
        
        try {
            let imgResponse = await customFetch(`https://${KEY_PATH}:3000/api/user/profile_photo`, {
                method: "GET",
                credentials: "include"
            })

            if (imgResponse.ok) {
                const imageBlob = await imgResponse.blob()
                profilePhotoUrl = URL.createObjectURL(imageBlob)
            }
        } catch (err) {
            console.error("Eroare la preluarea pozei de profil:", err)
        }

        if (generalData && typeof generalData === 'object' && !generalData.error) {
            return {
                username: generalData.username || "", 
                phone_number: generalData.phone_number || "", 
                description: generalData.description || "",
                preferences: generalData.preferences || {},
                notificationPreferences: generalData.notification_preferences || {},
                global_conversation_autodelete: generalData.global_conversation_autodelete || false,
                global_conversation_autodelete_message: generalData.global_conversation_autodelete_message || false,
                new_chat_availability: generalData.new_chat_availability ?? true,
                profile_photo: profilePhotoUrl
            }
        }      
        return null
    } catch (error) {
        console.error("Eroare la procesarea contextului de utilizator:", error)
        return null
    }
}

const getPrivacySettings = async () => {
    let response = await customFetch(`https://${KEY_PATH}:3000/api/user/get_privacy_settings`, {
            method: "GET",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        }) 
        
        if (!response.ok) {
            console.error("Eroare de server:", response.status)
            return null 
        }
        let notificationData = await response.json()

        if (notificationData && typeof notificationData === "object") return {
            email_visibility: notificationData.email_visibility,
            description_visibility: notificationData.description_visibility
        }
}

const getNotificationSounds = async () => {
    try {

    } catch(err) {
        
    }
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
    
    const [userInfo, setUserInfo] = useState({
        username: "", 
        phone_number: "", 
        description: "", 
        profile_photo: ""
    })

    const [privacyPreferences, setPrivacyPreferences] = useState ({
        name_visibility: "everyone", email_visibility: "everyone",
        phone_visibility: "friends", active_visibility: "friends",
        new_chat_availability: "friends"
    })

    useEffect(() => {
        if (isLogged == "true") {
            localStorage.setItem("isLogged", "true")
            
            const fetchUserData = async () => {
                const userDataObj = await getLoggedUserData()
                
                if (userDataObj) {
                    setUserInfo({
                        username: userDataObj.username, 
                        phone_number: userDataObj.phone_number, 
                        description: userDataObj.description,
                        notificationPreferences: userDataObj.notificationPreferences,
                        global_conversation_autodelete: userDataObj.global_conversation_autodelete,
                        global_conversation_autodelete_message: userDataObj.global_conversation_autodelete_message,
                        profile_photo: userDataObj.profile_photo
                    })

                    const privacyObject = await getPrivacySettings()

                    setPrivacyPreferences({
                        new_chat_availability: userDataObj.new_chat_availability,
                        email_visibility: privacyObject.email_visibility,
                        description_visibility: privacyObject.description_visibility
                    })
                    setThemePreferences(userDataObj.preferences || {dataPalette: 1, defaultFont: "font1"})
                } else {
                    let response = await customFetch(`https://${KEY_PATH}:3000/api/auth/logout`, {
                        method: "DELETE",
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include'
                    })

                    if (response.ok) {
                        setIsLogged(false)
                        localStorage.removeItem("isLogged")
                        window.location.href = "/login"
                    }
                }
            }
            
            fetchUserData()
        } else localStorage.removeItem("isLogged")
    }, [isLogged])

    return (
        <GeneralUserContext.Provider 
            value={{ theme, toggleTheme, setTheme, themePreferences, setThemePreferences,
            isLogged, setIsLogged, userInfo, setUserInfo, privacyPreferences, setPrivacyPreferences
         }}
        >
            {children}
        </GeneralUserContext.Provider>
    )
}

export const useTheme = () => useContext(GeneralUserContext)