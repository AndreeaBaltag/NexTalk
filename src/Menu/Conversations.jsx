<<<<<<< HEAD
import AvatarAndActive from "./AvatarAndActive.jsx"

import User from "../assets/icons/User.svg?react"

import "./Menu.css"

export default function Conversations() {
    return (
        <div className="conversationList">
            <AvatarAndActive />

            <h1>Conversations</h1>

            <div className="menuList">
                <div className="listItem" onClick={() => setChatOpen(true)}>
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                            <div className="activeCircle"></div>
                        </div>

                        <h2>Username</h2>
                    </div>

                    <h4 className = "date">11.08.2026</h4>

                    <div className="lastMessage">
                        <p>Last message</p>
                    </div>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <h4 className = "date">11.08.2026</h4>

                    <div className="lastMessage">
                        <p>Last message</p>
                    </div>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <h4 className = "date">11.08.2026</h4>

                    <div className="lastMessage">
                        <p>Last message</p>
                    </div>
                </div>
            </div>
        </div>
    )
=======
import AvatarAndActive from "./AvatarAndActive.jsx"

import User from "../assets/icons/User.svg?react"

import "./Menu.css"

export default function Conversations() {
    return (
        <div className="conversationList">
            <AvatarAndActive />

            <h1>Conversations</h1>

            <div className="menuList">
                <div className="listItem" onClick={() => setChatOpen(true)}>
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                            <div className="activeCircle"></div>
                        </div>

                        <h2>Username</h2>
                    </div>

                    <h4 className = "date">11.08.2026</h4>

                    <div className="lastMessage">
                        <p>Last message</p>
                    </div>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <h4 className = "date">11.08.2026</h4>

                    <div className="lastMessage">
                        <p>Last message</p>
                    </div>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <h4 className = "date">11.08.2026</h4>

                    <div className="lastMessage">
                        <p>Last message</p>
                    </div>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}