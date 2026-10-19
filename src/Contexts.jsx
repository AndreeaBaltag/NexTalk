import { createContext, useContext, useState, useEffect } from 'react'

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
    } catch (error) {throw error}
}

const getLoggedPublicData = async () => {
    try {
        let response = await customFetch(`https://${KEY_PATH}:3000/api/user/profile`, {
            method: "GET",
            credentials: 'include'
        }) 
        
        if (!response.ok) return null 

        let generalData = await response.json()

        if (generalData && typeof generalData === 'object' && !generalData.error) 
            return {
                username: generalData.username || "", 
                phone_number: generalData.phone_number || "", 
                description: generalData.description || ""
            }

        return null
    } catch (error) {console.error(error)}
}

const getProfilePhoto = async () => {
    let profilePhotoUrl = ""
        
    try {
        let imgResponse = await customFetch(`https://${KEY_PATH}:3000/api/user/profile_photo`, {
            method: "GET",
            credentials: "include"
        })

        if (imgResponse.ok) {
            const imageBlob = await imgResponse.blob()
            profilePhotoUrl = URL.createObjectURL(imageBlob)

            return profilePhotoUrl
        }
    } catch (err) {
        console.error(err)
    }
}

const getPrivacySettings = async () => {
    let response = await customFetch(`https://${KEY_PATH}:3000/api/settings`, {
        method: "GET",
        credentials: 'include'
    }) 
    
    if (!response.ok) {
        console.error("Eroare de server:", response.status)
        return null 
    }
    let userData = await response.json()

    if (userData && typeof userData === "object") return {
        theme_preferences: userData.theme_preferences || {},
        email_visibility: userData.email_visibility,
        description_visibility: userData.description_visibility,
        convo_delete_enabled: userData.convo_delete_enabled,
        new_chat_availability: userData.new_chat_availability,
        notification_preferences: userData.notification_preferences || {}
    }
}

const getNotificationSounds = async () => {
    try {

    } catch(err) {
        
    }
}

export function SettingsProvider({ children }) {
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

    const toggleTheme = () => {setTheme(theme === "light" ? "dark" : "light")}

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
        name_visibility: "Public", 
        email_visibility: "Friends",
        phone_visibility: "Friends", 
        active_visibility: "Friends",
        new_chat_availability: "Friends", 
        description_visibility: "Public",
        convo_delete_enabled: false,
        notification_preferences: {
            muteAllMessages: false,
            muteGroupMessages: false,
            muteAllCalls: false,
            muteGroupCalls: false
        }
    })

    const [isLoadingUser, setIsLoadingUser] = useState(true)

    useEffect(() => {
        if (isLogged === "true") {
            localStorage.setItem("isLogged", "true")
            
            const fetchUserData = async () => {
                setIsLoadingUser(true)
                const userDataObj = await getLoggedPublicData()
                
                if (userDataObj) {
                    setUserInfo({
                        username: userDataObj.username, 
                        phone_number: userDataObj.phone_number, 
                        description: userDataObj.description,
                        profile_photo: await getProfilePhoto()
                    })

                    const privacyObject = await getPrivacySettings()

                    if (privacyObject) {
                        setPrivacyPreferences({
                            new_chat_availability: privacyObject.new_chat_availability ?? userDataObj.new_chat_availability,
                            email_visibility: privacyObject.email_visibility,
                            description_visibility: privacyObject.description_visibility,
                            convo_delete_enabled: privacyObject.convo_delete_enabled,
                            notification_preferences: privacyObject.notification_preferences
                        })
                        
                        let themeData = privacyObject.theme_preferences
                        if (typeof themeData === 'string') {
                            try { themeData = JSON.parse(themeData) } 
                            catch (e) { themeData = {} }
                        }

                        if (themeData && Object.keys(themeData).length > 0) setThemePreferences(themeData)
                        else setThemePreferences({ dataPalette: 1, defaultFont: "font1" })
                        
                    }
                }
                setIsLoadingUser(false)
            }
            fetchUserData()
        } else {
            localStorage.removeItem("isLogged")
            setIsLoadingUser(false)
        }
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