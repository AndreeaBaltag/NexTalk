import QtQuick
import QtQuick.Layouts
import QtQuick.Controls.Basic

import "components/auth"
import "components/settings"
import "components/menu"


ApplicationWindow {
    id: root
    minimumWidth: 1366; minimumHeight: 768
    visibility: Window.Maximized; visible: true
    title: qsTr("nexTalk")


    property alias themeObj: theme
    property var userData: null


    QtObject {
        id: theme

        property bool isDarkMode: Application.styleHints.colorScheme === Qt.Dark

        readonly property color text:        isDarkMode ? "#FFF0F0F0" : "#FF16171B"
        readonly property color border:      isDarkMode ? "#C424252B" : "#C4C9C9C9"
        readonly property color background:  isDarkMode ? "#FF16171B" : "#FFF0F0F0"
        readonly property color background2: isDarkMode ? "#B94A4A4E" : "#8AD6CFCF"
        readonly property color red:         isDarkMode ? "#FFFF7B7B" : "#FFD90500"
        readonly property color green:                    "#FF10CE33"

        readonly property int space1: 4; readonly property int space2: 8
        readonly property int space4: 16; readonly property int space6: 24
        readonly property int space8: 32; readonly property int space12: 48

        readonly property int fs2xs: 12; readonly property int fsXs: 13
        readonly property int fsSm: 14; readonly property int fsBase: 15
        readonly property int fsMd: 16; readonly property int fsLg: 18
        readonly property int fsXl: 22; readonly property int fs3xl: 32

        readonly property real lhTight: 1.2; readonly property real lhNormal: 1.4

        readonly property real opFull: 1.0; readonly property real opPart: 0.75
        readonly property real opTrans: 0.5

        readonly property var palette1: ({ c1: "#8D0549", c2: "#F34FAF", c3: "#F0F3BD", c4: "#DCF0E1", c5: "#A8009A" })
        readonly property var palette2: ({ c1: "#FF99C8", c2: "#FCF6BD", c3: "#D0F4DE", c4: "#A9DEF9", c5: "#E4C1F9" })
        readonly property var palette3: ({ c1: "#05668D", c2: "#028090", c3: "#00A896", c4: "#02C39A", c5: "#F0F3BD" })
        readonly property var palette4: ({ c1: "#AEB4A9", c2: "#E0C1B3", c3: "#D89A9E", c4: "#C37D92", c5: "#846267" })
        readonly property var palette5: ({ c1: "#000814", c2: "#001D3D", c3: "#003566", c4: "#FFC300", c5: "#FFD60A" })
        readonly property var palette6: ({ c1: "#1A535C", c2: "#4ECDC4", c3: "#F7FFF7", c4: "#FF6B6B", c5: "#FFE66D" })
        readonly property var palette7: ({ c1: "#FFD6FF", c2: "#E7C6FF", c3: "#C8B6FF", c4: "#B8C0FF", c5: "#BBD0FF" })
        readonly property var palette8: ({ c1: "#E89005", c2: "#EC7505", c3: "#D84A05", c4: "#F42B03", c5: "#E70E02" })
    }

    readonly property string currentPath: pageMgr ? pageMgr.currentPath : ""
    function setRoute(newPath) {
        if (pageMgr && pageMgr.currentPath !== newPath) pageMgr.setCurrentPath(newPath)
    }

    readonly property bool isUserLoggedIn: false

    function updateRoute() {
        // if (!root.isUserLoggedIn) {
        //     if (currentPath !== "/login" && currentPath !== "/register") {
        //         setRoute("/login")
        //         return
        //     }
        //     if (currentPath === "/register")
        //         pageStack.replace(null, "components/auth/Register.qml", StackView.Immediate)
        //     else pageStack.replace(null, "components/auth/Login.qml", StackView.Immediate)

        //     return
        // }

        switch (currentPath) {
            case "/":
                pageStack.replace(null, "components/Home.qml", StackView.Immediate); break
            case "/saved":
                pageStack.replace(null, "components/menu/SavedMessages.qml", StackView.Immediate); break
            case "/calls":
                pageStack.replace(null, "components/menu/Calls.qml", StackView.Immediate); break
            case "/contacts":
                pageStack.replace(null, "components/menu/Contacts.qml", StackView.Immediate); break
            case "/login":
                pageStack.replace(null, "components/auth/Login.qml", StackView.Immediate); break
            case "/register":
                pageStack.replace(null, "components/auth/Register.qml", StackView.Immediate); break
            case "/settings":
                pageStack.replace(null, "components/settings/Settings.qml", StackView.Immediate); break
            case "/settings/account":
                pageStack.replace(null, "components/settings/Account.qml", StackView.Immediate); break
            case "/settings/conversations":
                pageStack.replace(null, "components/settings/Conversations.qml", StackView.Immediate); break
            case "/settings/notifications":
                pageStack.replace(null, "components/settings/Notifications.qml", StackView.Immediate); break
            case "/settings/privacy":
                pageStack.replace(null, "components/settings/Privacy.qml", StackView.Immediate); break
            default:
                setRoute("/")
                break
        }
    }

    onCurrentPathChanged: {
        Qt.callLater(updateRoute)
    }
    // onIsUserLoggedInChanged: {
    //     Qt.callLater(updateRoute)
    //     if (isUserLoggedIn) userData = sessionMgr.getUserData()
    //     else userData = null
    // }

    Component.onCompleted: {
        Qt.callLater(updateRoute)
        //userData = sessionMgr.getUserData()
    }

    StackView {
        id: pageStack
        anchors { left: parent.left; leftMargin: 70; right: parent.right; top: parent.top; bottom: parent.bottom }
        Layout.fillWidth: true; Layout.fillHeight: true
        //initialItem: isUserLoggedIn ? "Files/MyFilesPage.qml" : "Account/Login.qml"
        initialItem: "components/Home.qml"
        replaceEnter: Transition {} replaceExit: Transition {}
    }


    Shortcut { sequence: "F11"; onActivated: root.visibility = (root.visibility === Window.Maximized) ? Window.FullScreen : Window.Maximized }

    FlexboxLayout {
        anchors.fill: parent
        anchors.topMargin:    0
        anchors.bottomMargin: 0
        anchors.leftMargin:   0
        anchors.rightMargin:  0

        direction: menu.compact ? FlexboxLayout.Column : FlexboxLayout.Row
        alignItems: FlexboxLayout.AlignCenter

        SideMenu {
            visible: (currentPath != "/login" && currentPath != "/register")
        }
    }
}
