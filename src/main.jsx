import { StrictMode, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"

import { SettingsProvider, useTheme } from './Contexts.jsx'

import Chat from "./Chat/Chat.jsx"

import Conversations from "./Menu/Conversations.jsx"
import SavedMessages from "./Menu/SavedMessages.jsx"
import Calls from "./Menu/Calls.jsx"
import Contacts from "./Menu/Contacts.jsx"
import Menu from './Menu/Menu.jsx'

import Login from "./Account/Login.jsx"
import Register from "./Account/Register.jsx"
import Settings from "./Account/Settings.jsx"

function AppContent() {
    const { themePreferences, isLogged } = useTheme() 

    useEffect(() => {
        const root = document.getElementById('root')
        if (!root) return

        root.setAttribute("data-palette", themePreferences?.dataPalette || 1)
        root.className = themePreferences?.defaultFont || "font1"
    }, [themePreferences])

    return (
        <>
            {isLogged == "true" && <Menu />}

            <Suspense fallback={<h2>Loading page...</h2>}> 
                <Routes>
                    <Route path="/" element={isLogged == "true" ? <Conversations /> : <Navigate to="/login" replace />} />
                    <Route path="/saved" element={isLogged == "true" ? <SavedMessages /> : <Navigate to="/login" replace />} />
                    <Route path="/calls" element={isLogged == "true" ? <Calls /> : <Navigate to="/login" replace />} />
                    <Route path="/contacts" element={isLogged == "true" ? <Contacts /> : <Navigate to="/login" replace />} />
                    <Route path="/settings" element={isLogged == "true" ? <Settings /> : <Navigate to="/login" replace />} />

                    <Route path="/login" element={isLogged == "true" ? <Navigate to="/" replace /> : <Login />} />
                    <Route path="/register" element={isLogged == "true" ? <Navigate to="/" replace /> : <Register />} />

                    <Route path="*" element={<Navigate to={isLogged == "true" ? "/" : "/login"} replace />} />
                </Routes>
            </Suspense>
        </>
    )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <SettingsProvider>
          <BrowserRouter>
              <AppContent />
          </BrowserRouter>
      </SettingsProvider>
  </StrictMode>,
)
