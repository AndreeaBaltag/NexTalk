<<<<<<< HEAD
import AvatarAndActive from "./AvatarAndActive.jsx"
import User from "../assets/icons/User.svg?react"
import More from "../assets/icons/More.svg?react"

import "./Menu.css"

export default function Contacts() {
    return (
        <div className="conversationList font1">
            <AvatarAndActive />
            
            <h1>Contacts</h1>

            <div className="menuList">
                {/*la click pe el o sa afiseze sumarul profilului*/}
                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                            <div className="activeCircle"></div>
                        </div>

                        <h2>Username</h2>
                    </div>

                    <More className="contactOptionsBtn"/>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <More className="contactOptionsBtn"/>
                </div>
            </div>
        </div>
    )
=======
import AvatarAndActive from "./AvatarAndActive.jsx"
import User from "../assets/icons/User.svg?react"
import More from "../assets/icons/More.svg?react"

import "./Menu.css"

export default function Contacts() {
    return (
        <div className="conversationList font1">
            <AvatarAndActive />
            
            <h1>Contacts</h1>

            <div className="menuList">
                {/*la click pe el o sa afiseze sumarul profilului*/}
                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                            <div className="activeCircle"></div>
                        </div>

                        <h2>Username</h2>
                    </div>

                    <More className="contactOptionsBtn"/>
                </div>

                <div className="listItem">
                    <div className="activeUserCard">
                        <div className="avatarWrapper">
                            <User />
                        </div>

                        <h2>Username</h2>
                    </div>

                    <More className="contactOptionsBtn"/>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}