<<<<<<< HEAD
import { useState } from "react"

import About from "../assets/icons/About.svg?react"
import Add from "../assets/icons/Add.svg?react"
import AddCalendar from "../assets/icons/AddCalendar.svg?react"
import Attach from "../assets/icons/Attach.svg?react"
import Calls from "../assets/icons/Calls.svg?react"
import Image from "../assets/icons/Image.svg?react"
import Microphone from "../assets/icons/Microphone.svg?react"
import Notification from "../assets/icons/Notification.svg?react"
import Poll from "../assets/icons/Poll.svg?react"
import SeeCalendar from "../assets/icons/SeeCalendar.svg?react"
import Send from "../assets/icons/Send.svg?react"
import Sticker from "../assets/icons/Sticker.svg?react"
import VideoCall from "../assets/icons/VideoCall.svg?react"

import Test from "../assets/Test.jpg"

import "./Chat.css"

function InfoPannel() {
    const [messagesMuted, setMessagesMuted] = useState(false)
    const [callsMuted, setCallsMuted] = useState(false)

    const [groupName, setGroupName] = useState("Nume Grup") // Numele curent (sau transmis din props)
    const [tempName, setTempName] = useState(groupName)
    const [isEditing, setIsEditing] = useState(false)

    const isUnchanged = tempName.trim() === groupName

    const handleGroupNameClick = () => {
        if (!isEditing) {
            setTempName(groupName)
            setIsEditing(true)
        } else {
            if (!isUnchanged) setGroupName(tempName.trim())
            setIsEditing(false)
        }
    }

    return (
        <div id="chatInfoPannel">
            <h2>Details</h2>

            <div id="changeGroupName">
                {isEditing ? (
                    <input 
                        type="text" 
                        name="groupName" 
                        value={tempName} 
                        onChange={(e) => setTempName(e.target.value)}
                        autoFocus
                    />
                ) : (
                    <h2>{groupName}</h2>
                )}

                <button onClick={handleGroupNameClick}>
                    {!isEditing ? "Change" : (isUnchanged ? "Cancel" : "Save")}
                </button>
            </div>

            <div id="conversationCalendar">
                <h2>Shared calendar</h2>
            </div>

            <div id="muteNotifications">
                <div>
                    <Notification />
                    <h2>Mute messages</h2>

                    <input 
                        type="checkbox" 
                        checked={messagesMuted} 
                        onChange={(e) => setMessagesMuted(e.target.checked)} 
                    />
                </div>

                <div>
                    <Calls />
                    <h2>Mute calls</h2>

                    <input 
                        type="checkbox" 
                        checked={callsMuted} 
                        onChange={(e) => setCallsMuted(e.target.checked)} 
                    />
                </div>
            </div>
        </div>
    )
}

export default function Chat(props) {
    const isGroup = true 
    const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false)
    const [infoOpen, setInfoOpen] = useState(false)

    const sendMessage = () => {}
    const startCall = () => {}
    const startVideoCall = () => {}
    const createPoll = () => {}
    const addCalendarEvent = () => {}

    return( 
        <div className="container-style palette-1" id="chatContainer">
            <div className="chat-content">
                <input type="file" accept="image/png, image/jpeg" name="imgInput" hidden/>
                <input type="file" hidden name="attachInput"/>

                <div id="conversationInfo" className={infoOpen ? "infoOpen" : ""}>
                    <div className="mobileBackBtn" onClick={() => setOpenPage("")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6"/>
                        </svg>
                    </div>

                    <div id="chatActions">
                        <Calls onClick={() => startCall()}/>
                        <VideoCall onClick={() => startVideoCall()}/>
                        <About onClick={() => setInfoOpen(!infoOpen)}
                            className={infoOpen ? "active" : ""}
                        />
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <img src={Test} />
                            </div>
    
                            <h2 style={{marginTop: isGroup ? "10px" : "0"}}>Name</h2>
                        </div>
        
                        {!isGroup && <div className="lastMessage">
                            <p>Username</p>
                        </div>}
                    </div>
                </div>

                <div id="attachAndSend" className={infoOpen ? "infoOpen" : ""}>
                    <div className="addIconWrapper">
                        <Add onClick={() => setIsAttachMenuOpen(!isAttachMenuOpen)} 
                            className={isAttachMenuOpen ? "active" : ""} id="chatAttach" />
                        
                        {isAttachMenuOpen && (
                            <div id="attachMenu">
                                <div className="attachMenuItem" onClick={() => {
                                    document.querySelector("input[name='attachInput']").click()
                                    setIsAttachMenuOpen(false)
                                }}>
                                    <Attach />
                                    <span>Attach file</span>
                                </div>
                                
                                <div className="attachMenuItem" onClick={() => {
                                    document.querySelector("input[name='imgInput']").click()
                                    setIsAttachMenuOpen(false)
                                }}>
                                    <Image />
                                    <span>Image</span>
                                </div>
                                
                                <div className="attachMenuItem" onClick={() => setIsAttachMenuOpen(false)}>
                                    <Poll onClick={() => createPoll()}/>
                                    <span>Poll</span>
                                </div>
                                
                                <div className="attachMenuItem" onClick={() => setIsAttachMenuOpen(false)}>
                                    <AddCalendar onClick={() => addCalendarEvent()}/>
                                    <span>Add event</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <textarea id="messageField" placeholder="Write a message"></textarea>

                    <div>
                        <Microphone />
                        <Sticker />
                    </div>

                    <Send onClick={() => sendMessage()}/>
                </div>

                {infoOpen && <InfoPannel />}
            </div>
        </div>
    )
=======
import { useState } from "react"

import About from "../assets/icons/About.svg?react"
import Add from "../assets/icons/Add.svg?react"
import AddCalendar from "../assets/icons/AddCalendar.svg?react"
import Attach from "../assets/icons/Attach.svg?react"
import Calls from "../assets/icons/Calls.svg?react"
import Image from "../assets/icons/Image.svg?react"
import Microphone from "../assets/icons/Microphone.svg?react"
import Notification from "../assets/icons/Notification.svg?react"
import Poll from "../assets/icons/Poll.svg?react"
import SeeCalendar from "../assets/icons/SeeCalendar.svg?react"
import Send from "../assets/icons/Send.svg?react"
import Sticker from "../assets/icons/Sticker.svg?react"
import VideoCall from "../assets/icons/VideoCall.svg?react"

import Test from "../assets/Test.jpg"

import "./Chat.css"

function InfoPannel() {
    const [messagesMuted, setMessagesMuted] = useState(false)
    const [callsMuted, setCallsMuted] = useState(false)

    const [groupName, setGroupName] = useState("Nume Grup") // Numele curent (sau transmis din props)
    const [tempName, setTempName] = useState(groupName)
    const [isEditing, setIsEditing] = useState(false)

    const isUnchanged = tempName.trim() === groupName

    const handleGroupNameClick = () => {
        if (!isEditing) {
            setTempName(groupName)
            setIsEditing(true)
        } else {
            if (!isUnchanged) setGroupName(tempName.trim())
            setIsEditing(false)
        }
    }

    return (
        <div id="chatInfoPannel">
            <h2>Details</h2>

            <div id="changeGroupName">
                {isEditing ? (
                    <input 
                        type="text" 
                        name="groupName" 
                        value={tempName} 
                        onChange={(e) => setTempName(e.target.value)}
                        autoFocus
                    />
                ) : (
                    <h2>{groupName}</h2>
                )}

                <button onClick={handleGroupNameClick}>
                    {!isEditing ? "Change" : (isUnchanged ? "Cancel" : "Save")}
                </button>
            </div>

            <div id="conversationCalendar">
                <h2>Shared calendar</h2>
            </div>

            <div id="muteNotifications">
                <div>
                    <Notification />
                    <h2>Mute messages</h2>

                    <input 
                        type="checkbox" 
                        checked={messagesMuted} 
                        onChange={(e) => setMessagesMuted(e.target.checked)} 
                    />
                </div>

                <div>
                    <Calls />
                    <h2>Mute calls</h2>

                    <input 
                        type="checkbox" 
                        checked={callsMuted} 
                        onChange={(e) => setCallsMuted(e.target.checked)} 
                    />
                </div>
            </div>
        </div>
    )
}

export default function Chat(props) {
    const isGroup = true 
    const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false)
    const [infoOpen, setInfoOpen] = useState(false)

    const sendMessage = () => {}
    const startCall = () => {}
    const startVideoCall = () => {}
    const createPoll = () => {}
    const addCalendarEvent = () => {}

    return( 
        <div className="container-style palette-1" id="chatContainer">
            <div className="chat-content">
                <input type="file" accept="image/png, image/jpeg" name="imgInput" hidden/>
                <input type="file" hidden name="attachInput"/>

                <div id="conversationInfo" className={infoOpen ? "infoOpen" : ""}>
                    <div className="mobileBackBtn" onClick={() => setOpenPage("")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6"/>
                        </svg>
                    </div>

                    <div id="chatActions">
                        <Calls onClick={() => startCall()}/>
                        <VideoCall onClick={() => startVideoCall()}/>
                        <About onClick={() => setInfoOpen(!infoOpen)}
                            className={infoOpen ? "active" : ""}
                        />
                    </div>

                    <div className="listItem">
                        <div className="activeUserCard">
                            <div className="avatarWrapper">
                                <img src={Test} />
                            </div>
    
                            <h2 style={{marginTop: isGroup ? "10px" : "0"}}>Name</h2>
                        </div>
        
                        {!isGroup && <div className="lastMessage">
                            <p>Username</p>
                        </div>}
                    </div>
                </div>

                <div id="attachAndSend" className={infoOpen ? "infoOpen" : ""}>
                    <div className="addIconWrapper">
                        <Add onClick={() => setIsAttachMenuOpen(!isAttachMenuOpen)} 
                            className={isAttachMenuOpen ? "active" : ""} id="chatAttach" />
                        
                        {isAttachMenuOpen && (
                            <div id="attachMenu">
                                <div className="attachMenuItem" onClick={() => {
                                    document.querySelector("input[name='attachInput']").click()
                                    setIsAttachMenuOpen(false)
                                }}>
                                    <Attach />
                                    <span>Attach file</span>
                                </div>
                                
                                <div className="attachMenuItem" onClick={() => {
                                    document.querySelector("input[name='imgInput']").click()
                                    setIsAttachMenuOpen(false)
                                }}>
                                    <Image />
                                    <span>Image</span>
                                </div>
                                
                                <div className="attachMenuItem" onClick={() => setIsAttachMenuOpen(false)}>
                                    <Poll onClick={() => createPoll()}/>
                                    <span>Poll</span>
                                </div>
                                
                                <div className="attachMenuItem" onClick={() => setIsAttachMenuOpen(false)}>
                                    <AddCalendar onClick={() => addCalendarEvent()}/>
                                    <span>Add event</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <textarea id="messageField" placeholder="Write a message"></textarea>

                    <div>
                        <Microphone />
                        <Sticker />
                    </div>

                    <Send onClick={() => sendMessage()}/>
                </div>

                {infoOpen && <InfoPannel />}
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}