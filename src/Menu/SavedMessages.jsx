import { useTheme } from "../Contexts.jsx"

import "./Menu.css"

export default function SavedMessages() {
    const { themePreferences } = useTheme()

    return (
        <div className="conversationList" id="savedMessages">
            <div className={`container-style ${themePreferences.defaultPatternBackground}`}>                
                <div className="chat-content">
                    <h1>Saved messages</h1>
                </div>
            </div>
        </div>
    )
}