<<<<<<< HEAD
import { useState } from "react"

import AvatarAndActive from "./AvatarAndActive"

import Add from "../assets/icons/Add.svg?react"
import User from "../assets/icons/User.svg?react"
import Search from "../assets/icons/Search.svg?react"

import FinishedCall from "../assets/icons/FinishedCall.svg?react"
import MissedCall from "../assets/icons/MissedCall.svg?react"
import VideoCall from "../assets/icons/VideoCall.svg?react"

import "./Menu.css"

export default function Calls() {
    const [addOpen, setAddOpen] = useState(false)
     
    return (
        <div className="conversationList font1">
            <AvatarAndActive />

            <h1>Calls</h1>

            <div className="menuList">
                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <div className="callInfo">
                        <FinishedCall />
                        <h4 className="finished">Finished • 05:00</h4>
                    </div>
                    
                    <h4 className="date">11.08.2026</h4>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                            <div className="activeCircle"></div>
                        </div>

                        <h2>Username</h2>
                    </div>

                    <div className="callInfo">
                        <MissedCall />
                        <h4 className="finished">Missed</h4>
                    </div>
                    
                    <h4 className="date">11.08.2026</h4>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <div className="callInfo">
                        <VideoCall />
                        <h4 className="finished">Finished • 12:58</h4>
                    </div>
                    
                    <h4 className="date">11.08.2026</h4>
                </div>
            </div>
        </div>
    )
=======
import { useState } from "react"

import AvatarAndActive from "./AvatarAndActive"

import Add from "../assets/icons/Add.svg?react"
import User from "../assets/icons/User.svg?react"
import Search from "../assets/icons/Search.svg?react"

import FinishedCall from "../assets/icons/FinishedCall.svg?react"
import MissedCall from "../assets/icons/MissedCall.svg?react"
import VideoCall from "../assets/icons/VideoCall.svg?react"

import "./Menu.css"

export default function Calls() {
    const [addOpen, setAddOpen] = useState(false)
     
    return (
        <div className="conversationList font1">
            <AvatarAndActive />

            <h1>Calls</h1>

            <div className="menuList">
                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <div className="callInfo">
                        <FinishedCall />
                        <h4 className="finished">Finished • 05:00</h4>
                    </div>
                    
                    <h4 className="date">11.08.2026</h4>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                            <div className="activeCircle"></div>
                        </div>

                        <h2>Username</h2>
                    </div>

                    <div className="callInfo">
                        <MissedCall />
                        <h4 className="finished">Missed</h4>
                    </div>
                    
                    <h4 className="date">11.08.2026</h4>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <div className="callInfo">
                        <VideoCall />
                        <h4 className="finished">Finished • 12:58</h4>
                    </div>
                    
                    <h4 className="date">11.08.2026</h4>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}