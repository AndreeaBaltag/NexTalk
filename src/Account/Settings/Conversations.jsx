<<<<<<< HEAD
<<<<<<< HEAD
import { useState } from "react"

import bg1 from "../../assets/bgModels/bg1.png"
import bg2 from "../../assets/bgModels/bg2.png"
import bg3 from "../../assets/bgModels/bg3.png"
import bg4 from "../../assets/bgModels/bg4.png"
import bg5 from "../../assets/bgModels/bg5.png"
import bg6 from "../../assets/bgModels/bg6.png"
import bg7 from "../../assets/bgModels/bg7.png"
import bg8 from "../../assets/bgModels/bg8.png"

import "../Account.css"

export default function ConversationSettings() {
    const [privacyData, setPrivacyData] = useState({
        newConvRequests: "everyone",
        autoDeleteOnMessage: false,
        autoDeleteMessage: ""
    })

    const backgrounds = [bg1, bg2, bg3, bg4, bg5, bg6, bg7, bg8]
    const palettes = [1, 2, 3, 4, 5, 6, 7, 8]

    const [themeData, setThemeData] = useState({
        bg: 0,
        palette: 1,
        font: "3",
        customBgEnabled: false,
        customPaletteEnabled: false,
        customColors: ["#000000", "#333333", "#666666", "#999999", "#cccccc"]
    })

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setPrivacyData({ 
            ...privacyData, 
            [name]: type === "checkbox" ? checked : value 
        })
    }

    const updateProfileData = () => {
        // Daca autoDeleteOnMessage este activat si triggerMessage este gol, return
        if (privacyData.autoDeleteOnMessage && !privacyData.triggerMessage?.trim()) return
        
        // Daca customBgEnabled este true dar nu a fost incarcata nicio imagine, return
        if (themeData.customBgEnabled && !customBgFile) return
        
        // Daca nu s-a schimbat nicio setare fata de starea initiala/salvata, return
    }

    const selectStyle = {
        width: "100%", background: "transparent", border: "none", 
        outline: "none", color: "var(--text)", fontSize: "16px", 
        padding: "8px 0", cursor: "pointer"
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Chats</h1>

            <div className="profileFields">
                <div className="profileField">
                    <label>Who can start new conversations with you</label>

                    <div className="inputWrapper">
                        <select 
                            name="newConvRequests" 
                            value={privacyData.newConvRequests}
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="everyone">Everyone</option>
                            <option value="friends">Friends only</option>
                        </select>
                    </div>

                    {privacyData.newConvRequests === "everyone" ? 
                        <p className="fieldInfo">
                            Any user can start chats with you.
                        </p> : 
                        <p className="fieldInfo">
                            Only your friends will be able to start chats with you.
                        </p>}
                </div>

                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox" name="autoDeleteOnMessage"
                            checked={privacyData.autoDeleteOnMessage}
                            onChange={handleChange}
                            className="customCheckbox" id="autoDeleteCheckbox"
                        />
                        <span>Conversation auto-delete</span>
                    </label>

                    <p className="fieldInfo">
                        Enabling this will automatically delete the entire conversation for all participants when a specific trigger message is sent.
                    </p>

                    <div className="inputWrapper">
                        <input 
                            type="text" 
                            name="triggerMessage"
                            value={privacyData.triggerMessage}
                            disabled={!privacyData.autoDeleteOnMessage}
                            onChange={handleChange} 
                            placeholder="Trigger message" 
                            required
                        />
                    </div>
                </div>

            </div>

            <h1 style={{marginTop: "37px"}}>Default chat theme</h1>

            <div id="visualSettings">
                <div id="imageOptions" className="palette-1">
                    <div className="bgGrid">
                        {backgrounds.map((bg, index) => (
                            <div 
                                key={index} 
                                className={`bg-preview ${themeData.bg === index ? 'active' : ''}`}
                                style={{
                                    WebkitMaskImage: `url(${bg})`, 
                                    maskImage: `url(${bg})`
                                }}
                                onClick={() => setThemeData({...themeData, bg: index})}
                            />
                        ))}
                    </div>

                    <div className="profileField customThemeField" style={{ marginTop: "15px" }}>
                        <label className="checkboxLabel">
                            <input
                                type="checkbox" 
                                checked={themeData.customBgEnabled}
                                onChange={(e) => setThemeData({...themeData, customBgEnabled: e.target.checked})}
                                className="customCheckbox themeToggleCb"
                            />
                            <span>Custom Background</span>
                        </label>

                        <div className="inputWrapper">
                            <input type="file" accept="image/*" style={{ fontSize: "14px", padding: "4px 0" }}/>
                        </div>
                    </div>
                </div>

                <div id="colorsAndFonts">
                    <div className="paletteGrid">
                        {palettes.map((p) => (
                            <div 
                                key={p} 
                                className={`palette-preview palette-${p} ${themeData.palette === p ? 'active' : ''}`}
                                onClick={() => setThemeData({...themeData, palette: p})}
                            >
                                <div style={{background: 'var(--c1)'}}></div>
                                <div style={{background: 'var(--c2)'}}></div>
                                <div style={{background: 'var(--c3)'}}></div>
                                <div style={{background: 'var(--c4)'}}></div>
                                <div style={{background: 'var(--c5)'}}></div>
                            </div>
                        ))}
                    </div>

                    <div className="profileField customThemeField" style={{ marginTop: "15px" }}>
                        <label className="checkboxLabel">
                            <input
                                type="checkbox" 
                                checked={themeData.customPaletteEnabled}
                                onChange={(e) => setThemeData({...themeData, customPaletteEnabled: e.target.checked})}
                                className="customCheckbox themeToggleCb"
                            />
                            <span>Custom Palette</span>
                        </label>
                        <div className="inputWrapper colorInputsWrapper" style={{ marginLeft: "37px", width: "calc(100% - 37px)" }}>
                            {themeData.customColors.map((color, i) => (
                                <input 
                                    key={i} type="color" value={color}
                                    onChange={(e) => {
                                        const newColors = [...themeData.customColors];
                                        newColors[i] = e.target.value;
                                        setThemeData({...themeData, customColors: newColors});
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="profileField" style={{ marginTop: "10px" }}>
                        <label>Chat Font</label>
                        <div className="inputWrapper">
                            <select 
                                value={themeData.font}
                                onChange={(e) => setThemeData({...themeData, font: e.target.value})}
                                style={selectStyle}
                            >
                                <option value="1">Font 1 (System Default)</option>
                                <option value="2">Font 2 (Cabinet Grotesk)</option>
                                <option value="3">Font 3 (Chillax)</option>
                                <option value="4">Font 4 (Pally)</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
            
            <button className="saveProfileBtn" 
                style={{ marginTop: "50px"}}
                onClick={() => updateProfileData()}
            >
                Save
            </button>
        </div>
    )
=======
import { useState } from "react"
=======
import { useState, useEffect } from "react"

import { useTheme, customFetch } from "../../Contexts.jsx"
>>>>>>> 480b1ff3f23b0d0bf1199bd9ac93dcff423b766c

import bg1 from "../../assets/bgModels/bg1.png"
import bg2 from "../../assets/bgModels/bg2.png"
import bg3 from "../../assets/bgModels/bg3.png"
import bg4 from "../../assets/bgModels/bg4.png"
import bg5 from "../../assets/bgModels/bg5.png"
import bg6 from "../../assets/bgModels/bg6.png"
import bg7 from "../../assets/bgModels/bg7.png"
import bg8 from "../../assets/bgModels/bg8.png"

import "../Account.css"

export default function ConversationSettings() {
    const { themePreferences, setThemePreferences, userInfo, setUserInfo } = useTheme()

    const backgrounds = [bg1, bg2, bg3, bg4, bg5, bg6, bg7, bg8]
    const palettes = [1, 2, 3, 4, 5, 6, 7, 8]

    const getBgIndex = (bgStr) => {
        if (!bgStr) return 0
        const num = parseInt(bgStr.replace("bg", ""), 10)
        return isNaN(num) ? 0 : Math.max(0, num - 1)
    }

    const getFontValue = (fontStr) => {
        if (!fontStr) return "1"
        return fontStr.replace("font", "")
    }

    const [themeData, setThemeData] = useState({
        bg: getBgIndex(themePreferences?.defaultPatternBackground),
        palette: themePreferences?.dataPalette || themePreferences?.["data-palette"] || 1,
        font: getFontValue(themePreferences?.defaultFont),
        customBgEnabled: themePreferences?.customBgEnabled || false,
        customPaletteEnabled: themePreferences?.customPaletteEnabled || false,
        customColors: themePreferences?.customColors || ["#000000", "#333333", "#666666", "#999999", "#cccccc"]
    })

    useEffect(() => {
        if (themePreferences) 
            setThemeData((prev) => ({
                ...prev,
                bg: getBgIndex(themePreferences.defaultPatternBackground),
                palette: themePreferences.dataPalette || themePreferences["data-palette"] || 1,
                font: getFontValue(themePreferences.defaultFont),
                customBgEnabled: themePreferences.customBgEnabled || false,
                customPaletteEnabled: themePreferences.customPaletteEnabled || false,
                customColors: themePreferences.customColors || ["#000000", "#333333", "#666666", "#999999", "#cccccc"]
            }))
    }, [themePreferences])

    const [autoDelete, setAutoDelete] = useState({
        newConvRequests: userInfo?.new_chat_availability || "everyone",
        autoDeleteOnMessage: Boolean(userInfo?.global_conversation_autodelete),
        autoDeleteMessage: userInfo?.global_conversation_autodelete_message || ""
    })

    useEffect(() => {
        if (userInfo) setAutoDelete({
            newConvRequests: userInfo.new_chat_availability || "everyone",
            autoDeleteOnMessage: Boolean(userInfo.global_conversation_autodelete),
            autoDeleteMessage: userInfo.global_conversation_autodelete_message || ""
        })
    }, [userInfo])

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        setAutoDelete({ 
            ...autoDelete, [name]: type === "checkbox" ? checked : value 
        })
    }

    const updateAutoDelete = async () => {
        try {
            let response = await customFetch("https://192.168.1.176:3000/api/user/global_conversation_preferences", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(autoDelete)
            })

            let data = await response.json()

            if (response.ok || data.status === 200) {
                setUserInfo(prev => ({
                    ...prev,
                    new_chat_availability: autoDelete.newConvRequests,
                    global_conversation_autodelete: autoDelete.autoDeleteOnMessage,
                    global_conversation_autodelete_message: autoDelete.autoDeleteMessage
                }))
            }
        } catch (error) {
            console.error("Failed to update auto-delete settings:", error)
        }
    }

    const updateTheme = async () => {
        const updatedPreferences = {
            dataPalette: themeData.palette,
            defaultFont: `font${themeData.font}`,
            defaultPatternBackground: `bg${themeData.bg + 1}`,
            customBgEnabled: themeData.customBgEnabled, 
            customPaletteEnabled: themeData.customPaletteEnabled,
            customColors: themeData.customColors
        }
        
        let response = await customFetch("https://192.168.1.176:3000/api/user/change_theme", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(updatedPreferences)
        })

        let data = await response.json()

        if (response.status === 200 || data.status === 200) setThemePreferences(updatedPreferences)
    }

    const selectStyle = {
        width: "100%", background: "transparent", border: "none", 
        outline: "none", color: "var(--text)", fontSize: "16px", 
        padding: "8px 0", cursor: "pointer"
    }

    return (
        <div className="settingsContent profileContainer">
            <h1>Chats</h1>

            <div className="profileFields">
                <div className="profileField">
                    <label>Who can start new conversations with you</label>

                    <div className="inputWrapper">
                        <select 
                            name="newConvRequests" 
                            value={autoDelete.newConvRequests}
                            onChange={handleChange}
                            style={selectStyle}
                        >
                            <option value="everyone">Everyone</option>
                            <option value="friends only">Friends only</option>
                        </select>
                    </div>

                    {autoDelete.newConvRequests === "everyone" ? 
                        <p className="fieldInfo">
                            Any user can start chats with you.
                        </p> : 
                        <p className="fieldInfo">
                            Only your friends will be able to start chats with you.
                        </p>}
                </div>

                <div className="profileField">
                    <label className="checkboxLabel">
                        <input
                            type="checkbox" name="autoDeleteOnMessage"
                            checked={autoDelete.autoDeleteOnMessage}
                            onChange={handleChange}
                            className="customCheckbox" id="autoDeleteCheckbox"
                        />
                        <span>Conversation auto-delete</span>
                    </label>

                    <p className="fieldInfo">
                        Enabling this will automatically delete the entire conversation for all participants when a specific trigger message is sent.
                    </p>

                    <div className="inputWrapper">
                        <input 
                            type="text" name="autoDeleteMessage"
                            value={autoDelete.autoDeleteMessage || ""}
                            disabled={!autoDelete.autoDeleteOnMessage}
                            onChange={handleChange} 
                            placeholder="Trigger message" required
                        />
                    </div>
                </div>

                <button className="saveProfileBtn" onClick={() => updateAutoDelete()}>
                    Save Auto-delete Settings
                </button>
            </div>

            <h1 style={{marginTop: "37px"}}>Default chat theme</h1>

            <div id="visualSettings">
                <div id="imageOptions" className={!themeData.customPaletteEnabled ? `palette-${themeData.palette}` : ''}
                    style={themeData.customPaletteEnabled ? {
                        '--c1': themeData.customColors[0],
                        '--c2': themeData.customColors[1],
                        '--c3': themeData.customColors[2],
                        '--c4': themeData.customColors[3],
                        '--c5': themeData.customColors[4]
                    } : {}}
                >
                    <div className="bgGrid">
                        {backgrounds.map((bg, index) => (
                            <div 
                                key={index} 
                                className={`bg-preview ${themeData.bg === index ? 'active' : ''}`}
                                style={{
                                    WebkitMaskImage: `url(${bg})`, 
                                    maskImage: `url(${bg})`
                                }}
                                onClick={() => setThemeData({...themeData, bg: index})}
                            />
                        ))}
                    </div>

                    <div className="profileField customThemeField" style={{ marginTop: "15px" }}>
                        <label className="checkboxLabel">
                            <input
                                type="checkbox" 
                                checked={themeData.customBgEnabled}
                                onChange={(e) => setThemeData({...themeData, customBgEnabled: e.target.checked})}
                                className="customCheckbox themeToggleCb"
                            />
                            <span>Custom Background</span>
                        </label>

                        <div className="inputWrapper">
                            <input type="file" accept="image/*" style={{ fontSize: "14px", padding: "4px 0" }}/>
                        </div>
                    </div>
                </div>

                <div id="colorsAndFonts">
                    <div className="paletteGrid">
                        {palettes.map((p) => (
                            <div 
                                key={p} 
                                className={`palette-preview palette-${p} ${themeData.palette === p ? 'active' : ''}`}
                                onClick={() => setThemeData({...themeData, palette: p})}
                            >
                                <div style={{background: 'var(--c1)'}}></div>
                                <div style={{background: 'var(--c2)'}}></div>
                                <div style={{background: 'var(--c3)'}}></div>
                                <div style={{background: 'var(--c4)'}}></div>
                                <div style={{background: 'var(--c5)'}}></div>
                            </div>
                        ))}
                    </div>

                    <div className="profileField customThemeField" style={{ marginTop: "15px" }}>
                        <label className="checkboxLabel">
                            <input
                                type="checkbox" 
                                checked={themeData.customPaletteEnabled}
                                onChange={(e) => setThemeData({...themeData, customPaletteEnabled: e.target.checked})}
                                className="customCheckbox themeToggleCb"
                            />
                            <span>Custom Palette</span>
                        </label>
                        <div className="inputWrapper colorInputsWrapper" style={{ marginLeft: "37px", width: "calc(100% - 37px)" }}>
                            {themeData.customColors.map((color, i) => (
                                <input 
                                    key={i} type="color" value={color}
                                    onChange={(e) => {
                                        const newColors = [...themeData.customColors];
                                        newColors[i] = e.target.value;
                                        setThemeData({...themeData, customColors: newColors});
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="profileField" style={{ marginTop: "10px" }}>
                        <label>Chat Font</label>
                        <div className="inputWrapper">
                            <select 
                                value={themeData.font}
                                onChange={(e) => setThemeData({...themeData, font: e.target.value})}
                                style={selectStyle}
                            >
                                <option value="1">Font 1 (System Default)</option>
                                <option value="2">Font 2 (Cabinet Grotesk)</option>
                                <option value="3">Font 3 (Chillax)</option>
                                <option value="4">Font 4 (Pally)</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
            
            <button className="saveProfileBtn" style={{ marginTop: "50px"}}
                onClick={() => updateTheme()}
            >
                Save Theme Settings
            </button>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}