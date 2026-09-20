<<<<<<< HEAD
document.documentElement.setAttribute("data-theme", localStorage.getItem("theme") ? localStorage.getItem("theme") : "light")

function toggleTheme() {         
    const current = document.documentElement.getAttribute("data-theme") ? document.documentElement.getAttribute("data-theme") : "light"
    const next = current === "dark" ? "light" : "dark"
    document.documentElement.setAttribute("data-theme", next)
    localStorage.setItem("theme", next)
}

function isMobile () {
    if (navigator.userAgentData) return localStorage.setItem("mobile", navigator.userAgentData.mobile && window.innerWidth <= 500)
    return localStorage.setItem("mobile", /Mobi|Android/i.test(navigator.userAgent) && window.innerWidth <= 500)
=======
document.documentElement.setAttribute("data-theme", localStorage.getItem("theme") ? localStorage.getItem("theme") : "light")

function toggleTheme() {         
    const current = document.documentElement.getAttribute("data-theme") ? document.documentElement.getAttribute("data-theme") : "light"
    const next = current === "dark" ? "light" : "dark"
    document.documentElement.setAttribute("data-theme", next)
    localStorage.setItem("theme", next)
}

function isMobile () {
    if (navigator.userAgentData) return localStorage.setItem("mobile", navigator.userAgentData.mobile && window.innerWidth <= 500)
    return localStorage.setItem("mobile", /Mobi|Android/i.test(navigator.userAgent) && window.innerWidth <= 500)
>>>>>>> 3594fcd8c367005f0c818911c21187dd8b57d59e
}