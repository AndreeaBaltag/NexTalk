<<<<<<< HEAD
import { useState } from "react"
import { customFetch, useTheme } from "../Contexts.jsx"

import Add from "../assets/icons/Add.svg?react"
import More from "../assets/icons/More.svg?react"
import User from "../assets/icons/User.svg?react"
import Search from "../assets/icons/Search.svg?react"

import "./Menu.css"

export default function AvatarAndActive() {
    const [addOpen, setAddOpen] = useState(false)
    const [moreOpen, setMoreOpen] = useState(false)
    const { userInfo } = useTheme()

    const [search, setSearch] = useState("")

    return (
        <div id="avatarAndActive">
            <div id="userDisplay">
                <div className="avatarWrapper">
                    <User />
                    <div className="activeCircle"></div>
                </div>

                <h2 className="cursive">{userInfo.username}</h2>
                <More className={moreOpen ? "active" : ""} onClick={() => setMoreOpen(!moreOpen)}/>
            </div>

            <div id="searchContexts">
                <Add className={addOpen ? "active" : ""} onClick={() => setAddOpen(!addOpen)}/>
                <input 
                    type="text" 
                    placeholder="Search for contacts and groups"
                    onChange={(e) => setSearch(e.target.value)}
                    value={search}
                />
                <Search />
            </div>

            <div id="menuActiveUsers">
                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>
            </div>
        </div>
    )
=======
import { useState } from "react"
import { customFetch, useTheme } from "../Contexts.jsx"

import Add from "../assets/icons/Add.svg?react"
import More from "../assets/icons/More.svg?react"
import User from "../assets/icons/User.svg?react"
import Search from "../assets/icons/Search.svg?react"

import "./Menu.css"

export default function AvatarAndActive() {
    const [addOpen, setAddOpen] = useState(false)
    const [moreOpen, setMoreOpen] = useState(false)
    const { userInfo } = useTheme()

    const [search, setSearch] = useState("")

    return (
        <div id="avatarAndActive">
            <div id="userDisplay">
                <div className="avatarWrapper">
                    <User />
                    <div className="activeCircle"></div>
                </div>

                <h2 className="cursive">{userInfo.username}</h2>
                <More className={moreOpen ? "active" : ""} onClick={() => setMoreOpen(!moreOpen)}/>
            </div>

            <div id="searchContexts">
                <Add className={addOpen ? "active" : ""} onClick={() => setAddOpen(!addOpen)}/>
                <input 
                    type="text" 
                    placeholder="Search for contacts and groups"
                    onChange={(e) => setSearch(e.target.value)}
                    value={search}
                />
                <Search />
            </div>

            <div id="menuActiveUsers">
                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>

                <div className="activeUserCard">
                    <div className="avatarWrapper">
                        <User />
                        <div className="activeCircle"></div>
                    </div>
                    <h4>Username</h4>
                </div>
            </div>
        </div>
    )
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}