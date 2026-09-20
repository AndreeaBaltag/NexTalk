<<<<<<< HEAD
<<<<<<< HEAD
import "./Menu.css"

export default function SavedMessages() {

    return (
        <div className="conversationList" id="savedMessages">
            <div className="container-style palette-1">
                <div className="chat-content">
                    <h1>Saved messages</h1>
                </div>
            </div>
        </div>
    )
=======
=======
import { useTheme } from "../Contexts.jsx"

>>>>>>> 480b1ff3f23b0d0bf1199bd9ac93dcff423b766c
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
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}