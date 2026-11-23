import { useState, useId } from "react"
import { useTheme, customFetch } from "../../Contexts.jsx"

import bg1 from "../../assets/bgModels/bg1.png"
import bg2 from "../../assets/bgModels/bg2.png"
import bg3 from "../../assets/bgModels/bg3.png"
import bg4 from "../../assets/bgModels/bg4.png"
import bg5 from "../../assets/bgModels/bg5.png"
import bg6 from "../../assets/bgModels/bg6.png"
import bg7 from "../../assets/bgModels/bg7.png"
import bg8 from "../../assets/bgModels/bg8.png"

import "../Account.css"

const KEY_PATH = import.meta.env.VITE_KEY_PATH

const updateAutoDeleteAPI = async (payload) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/user/global_conversation_preferences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
    })

    const data = await result.json()
    return { ok: result.ok || data.status === 200, data }
}

const updateThemeAPI = async (updatedPreferences) => {
    const result = await customFetch(`https://${KEY_PATH}:3000/api/user/change_theme`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updatedPreferences)
    })

    const data = await result.json()
    return { ok: result.ok || result.status === 200 || data.status === 200, data }
}

function AutoDeleteSettings({ userInfo, setUserInfo }) {
    const availabilityId = useId()
    const availabilityInfoId = useId()
    const triggerMsgId = useId()
    const autoDeleteInfoId = useId()

    const [autoDelete, setAutoDelete] = useState(() => ({
        newConvRequests: userInfo?.new_chat_availability || "everyone",
        autoDeleteOnMessage: Boolean(userInfo?.global_conversation_autodelete),
        autoDeleteMessage: userInfo?.global_conversation_autodelete_message || ""
    }))
    const [busy, setBusy] = useState(false)
    const [status, setStatus] = useState({ ok: false, text: "" })

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setAutoDelete(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }))
    }

    const handleSave = async (e) => {
        e.preventDefault()
        if (busy) return

        setBusy(true)
        setStatus({ ok: false, text: "" })

        try {
            const { ok, data } = await updateAutoDeleteAPI(autoDelete)

            if (ok) {
                setUserInfo(prev => ({
                    ...prev,
                    new_chat_availability: autoDelete.newConvRequests,
                    global_conversation_autodelete: autoDelete.autoDeleteOnMessage,
                    global_conversation_autodelete_message: autoDelete.autoDeleteMessage
                }))
                setStatus({ ok: true, text: "Conversation settings saved" })
            } else {
                setStatus({ ok: false, text: data.message || "Failed to save settings" })
            }
        } catch {
            setStatus({ ok: false, text: "Server connection error" })
        } finally {
            setBusy(false)
        }
    }

    return (
        <form className="profileFields" onSubmit={handleSave}>
            <div className="profileField">
                <label htmlFor={availabilityId}>Who can start new conversations with you</label>

                <div className="inputWrapper">
                    <select
                        id={availabilityId}
                        name="newConvRequests"
                        value={autoDelete.newConvRequests}
                        onChange={handleChange}
                        aria-describedby={availabilityInfoId}
                        className="settingsSelect"
                    >
                        <option value="everyone">Everyone</option>
                        <option value="friends only">Friends only</option>
                    </select>
                </div>

                <p id={availabilityInfoId} className="fieldInfo">
                    {autoDelete.newConvRequests === "everyone"
                        ? "Any user can start chats with you."
                        : "Only your friends will be able to start chats with you."}
                </p>
            </div>

            <div className="profileField">
                <label className="checkboxLabel">
                    <input
                        type="checkbox"
                        name="autoDeleteOnMessage"
                        checked={autoDelete.autoDeleteOnMessage}
                        onChange={handleChange}
                        className="customCheckbox"
                        id="autoDeleteCheckbox"
                    />
                    <span>Conversation auto-delete</span>
                </label>

                <p id={autoDeleteInfoId} className="fieldInfo">
                    Enabling this will automatically delete the entire conversation for all participants when a specific trigger message is sent.
                </p>

                <label htmlFor={triggerMsgId} className="visually-hidden">Trigger message</label>
                <div className="inputWrapper">
                    <input
                        id={triggerMsgId}
                        type="text"
                        name="autoDeleteMessage"
                        value={autoDelete.autoDeleteMessage || ""}
                        disabled={!autoDelete.autoDeleteOnMessage}
                        onChange={handleChange}
                        aria-describedby={autoDeleteInfoId}
                        placeholder="Trigger message"
                        required
                        maxLength={255}
                    />
                </div>
            </div>

            <button type="submit" className="saveProfileBtn" disabled={busy} style={{ marginTop: "-8px" }}>
                {busy ? "Saving..." : "Save Auto-delete Settings"}
            </button>

            <p role="status" aria-live="polite" className={status.ok ? "green" : "red"}>
                {status.text}
            </p>
        </form>
    )
}

function ThemeSettings({ themePreferences, setThemePreferences }) {
    const customBgId = useId()
    const chatFontId = useId()

    const backgrounds = [bg1, bg2, bg3, bg4, bg5, bg6, bg7, bg8]
    const palettes = [1, 2, 3, 4, 5, 6, 7, 8]

    const getBgIndex = (bgStr) => {
        if (!bgStr) return 0
        const num = parseInt(bgStr.replace("bg", ""), 10)
        return isNaN(num) ? 0 : Math.max(0, num - 1)
    }

    const getFontValue = (fontStr) => (fontStr ? fontStr.replace("font", "") : "1")

    const [themeData, setThemeData] = useState(() => ({
        bg: getBgIndex(themePreferences?.defaultPatternBackground),
        palette: themePreferences?.dataPalette || themePreferences?.["data-palette"] || 1,
        font: getFontValue(themePreferences?.defaultFont),
        customBgEnabled: themePreferences?.customBgEnabled || false,
        customPaletteEnabled: themePreferences?.customPaletteEnabled || false,
        customColors: themePreferences?.customColors || ["#000000", "#333333", "#666666", "#999999", "#cccccc"]
    }))
    const [busy, setBusy] = useState(false)
    const [status, setStatus] = useState({ ok: false, text: "" })

    const handleSave = async (e) => {
        e.preventDefault()
        if (busy) return

        const updatedPreferences = {
            dataPalette: themeData.palette,
            defaultFont: `font${themeData.font}`,
            defaultPatternBackground: `bg${themeData.bg + 1}`,
            customBgEnabled: themeData.customBgEnabled,
            customPaletteEnabled: themeData.customPaletteEnabled,
            customColors: themeData.customColors
        }

        setBusy(true)
        setStatus({ ok: false, text: "" })

        try {
            const { ok, data } = await updateThemeAPI(updatedPreferences)
            if (ok) {
                setThemePreferences(updatedPreferences)
                setStatus({ ok: true, text: "Theme settings saved" })
            } else {
                setStatus({ ok: false, text: data.message || "Failed to save theme settings" })
            }
        } catch {
            setStatus({ ok: false, text: "Server connection error" })
        } finally {
            setBusy(false)
        }
    }

    return (
        <form onSubmit={handleSave}>
            <div id="visualSettings">
                <div
                    id="imageOptions"
                    className={!themeData.customPaletteEnabled ? `palette-${themeData.palette}` : ""}
                    style={themeData.customPaletteEnabled ? {
                        "--c1": themeData.customColors[0], "--c2": themeData.customColors[1],
                        "--c3": themeData.customColors[2], "--c4": themeData.customColors[3], "--c5": themeData.customColors[4]
                    } : {}}
                >
                    <div className="bgGrid">
                        {backgrounds.map((bg, index) => (
                            <button
                                type="button"
                                key={index}
                                className={`bg-preview ${themeData.bg === index ? "active" : ""}`}
                                style={{ WebkitMaskImage: `url(${bg})`, maskImage: `url(${bg})` }}
                                aria-pressed={themeData.bg === index}
                                aria-label={`Background pattern ${index + 1}`}
                                onClick={() => setThemeData(prev => ({ ...prev, bg: index }))}
                            />
                        ))}
                    </div>

                    <div className="profileField customThemeField" style={{ marginTop: "15px" }}>
                        <label className="checkboxLabel">
                            <input
                                type="checkbox"
                                checked={themeData.customBgEnabled}
                                onChange={(e) => setThemeData(prev => ({ ...prev, customBgEnabled: e.target.checked }))}
                                className="customCheckbox themeToggleCb"
                            />
                            <span>Custom Background</span>
                        </label>

                        <label htmlFor={customBgId} className="visually-hidden">Custom background image</label>
                        <div className="inputWrapper">
                            <input
                                id={customBgId}
                                type="file"
                                accept="image/*"
                                disabled={!themeData.customBgEnabled}
                                className="settingsFileInput"
                            />
                        </div>
                    </div>
                </div>

                <div id="colorsAndFonts">
                    <div className="paletteGrid">
                        {palettes.map((p) => (
                            <button
                                type="button"
                                key={p}
                                className={`palette-preview palette-${p} ${themeData.palette === p ? "active" : ""}`}
                                aria-pressed={themeData.palette === p}
                                aria-label={`Color palette ${p}`}
                                onClick={() => setThemeData(prev => ({ ...prev, palette: p }))}
                            >
                                <div style={{ background: "var(--c1)" }} />
                                <div style={{ background: "var(--c2)" }} />
                                <div style={{ background: "var(--c3)" }} />
                                <div style={{ background: "var(--c4)" }} />
                                <div style={{ background: "var(--c5)" }} />
                            </button>
                        ))}
                    </div>

                    <div className="profileField customThemeField" style={{ marginTop: "15px" }}>
                        <label className="checkboxLabel">
                            <input
                                type="checkbox"
                                checked={themeData.customPaletteEnabled}
                                onChange={(e) => setThemeData(prev => ({ ...prev, customPaletteEnabled: e.target.checked }))}
                                className="customCheckbox themeToggleCb"
                            />
                            <span>Custom Palette</span>
                        </label>

                        <div className="inputWrapper colorInputsWrapper" style={{ marginLeft: "37px", width: "calc(100% - 37px)" }}>
                            {themeData.customColors.map((color, i) => (
                                <input
                                    key={i}
                                    type="color"
                                    value={color}
                                    disabled={!themeData.customPaletteEnabled}
                                    aria-label={`Custom palette color ${i + 1}`}
                                    onChange={(e) => setThemeData(prev => ({
                                        ...prev,
                                        customColors: prev.customColors.with(i, e.target.value)
                                    }))}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="profileField" style={{ marginTop: "10px" }}>
                        <label htmlFor={chatFontId}>Chat Font</label>
                        <div className="inputWrapper">
                            <select
                                id={chatFontId}
                                value={themeData.font}
                                onChange={(e) => setThemeData(prev => ({ ...prev, font: e.target.value }))}
                                className="settingsSelect"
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

            <button type="submit" className="saveProfileBtn" disabled={busy}>
                {busy ? "Saving..." : "Save Theme Settings"}
            </button>

            <p role="status" aria-live="polite" className={status.ok ? "green" : "red"}>
                {status.text}
            </p>
        </form>
    )
}

export default function ConversationSettings() {
    const { themePreferences, setThemePreferences, userInfo, setUserInfo } = useTheme()

    const userKey = `${userInfo?.new_chat_availability ?? ""}-${userInfo?.global_conversation_autodelete ?? ""}-${userInfo?.global_conversation_autodelete_message ?? ""}`
    const themeKey = `${themePreferences?.defaultPatternBackground ?? ""}-${themePreferences?.dataPalette ?? ""}-${themePreferences?.defaultFont ?? ""}`

    return (
        <div className="settingsContent profileContainer">
            <h1>Chats</h1>
            <AutoDeleteSettings key={userKey} userInfo={userInfo} setUserInfo={setUserInfo} />

            <h2 className="sectionHeading" style={{ marginTop: "var(--space-8)" }}>Default chat theme</h2>
            <ThemeSettings key={themeKey} themePreferences={themePreferences} setThemePreferences={setThemePreferences} />
        </div>
    )
} 