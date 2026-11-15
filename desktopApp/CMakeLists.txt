cmake_minimum_required(VERSION 3.16)

project(desktopApp VERSION 0.1 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Qt6 REQUIRED COMPONENTS Quick Svg)

qt_standard_project_setup(REQUIRES 6.10)

# Content of downloaded design from Figma to Qt or similar
if (EXISTS "${CMAKE_CURRENT_LIST_DIR}/importedcontent/CMakeLists.txt")
    add_subdirectory(${CMAKE_CURRENT_LIST_DIR}/importedcontent)
endif()

qt_add_executable(appdesktopApp
    main.cpp
)

qt_add_qml_module(appdesktopApp
    URI desktopApp


    QML_FILES
        Main.qml
        components/Home.qml

        #Auth
        components/auth/Login.qml components/auth/Register.qml

        #Menu
        components/menu/AvatarAndActive.qml components/menu/Calls.qml
        components/menu/Contacts.qml components/menu/Conversations.qml
        components/menu/SideMenu.qml components/menu/SavedMessages.qml

        #Settings
        components/settings/Account.qml components/settings/Conversations.qml
        components/settings/Notifications.qml components/settings/Privacy.qml
        components/settings/Profile.qml components/settings/Settings.qml


    RESOURCES
        assets/Test.jpg

        #Backgrounds
        assets/bgModels/bg1.png assets/bgModels/bg2.png
        assets/bgModels/bg3.png assets/bgModels/bg4.png
        assets/bgModels/bg5.png assets/bgModels/bg6.png
        assets/bgModels/bg7.png assets/bgModels/bg8.png

        #Fonts
        assets/fonts/Awesome.ttf
        assets/fonts/CabinetGrotesk.ttf
        assets/fonts/Chillax.ttf
        assets/fonts/Pally.ttf
        assets/fonts/Recia.ttf

        #Icons
        assets/icons/About.svg assets/icons/Add.svg assets/icons/AddCalendar.svg assets/icons/AddFriendRequest.svg assets/icons/Attach.svg
        assets/icons/BlockUser.svg assets/icons/Bookmark.svg assets/icons/Calls.svg assets/icons/CancelFriendRequest.svg
        assets/icons/ChangePhoto.svg assets/icons/Chat.svg assets/icons/ChatFull.svg assets/icons/Check.svg assets/icons/DarkTheme.svg
        assets/icons/Delete.svg assets/icons/Download.svg assets/icons/Email.svg assets/icons/FinishedCall.svg assets/icons/Forward.svg
        assets/icons/Friends.svg assets/icons/Heart.svg assets/icons/Image.svg assets/icons/LightTheme.svg assets/icons/Logout.svg
        assets/icons/Microphone.svg assets/icons/MissedCall.svg assets/icons/More.svg assets/icons/Notification.svg assets/icons/Password.svg
        assets/icons/Poll.svg assets/icons/RemoveFriend.svg assets/icons/Search.svg assets/icons/SeeCalendar.svg assets/icons/Seen.svg
        assets/icons/Send.svg assets/icons/Share.svg assets/icons/Sticker.svg assets/icons/User.svg assets/icons/VideoCall.svg

    SOURCES
        #pagemgr
        sources/pagemgr/pagemgr.cpp sources/pagemgr/pagemgr.h

        #Auth
        sources/auth/auth.h
        sources/auth/login.cpp sources/auth/register.cpp

        #Settings
        sources/settings/account.cpp sources/settings/account.h
        sources/settings/conversations.cpp sources/settings/conversations.h
        sources/settings/notifications.cpp sources/settings/notifications.h
)

set_target_properties(appdesktopApp PROPERTIES
    MACOSX_BUNDLE_BUNDLE_VERSION ${PROJECT_VERSION}
    MACOSX_BUNDLE_SHORT_VERSION_STRING ${PROJECT_VERSION_MAJOR}.${PROJECT_VERSION_MINOR}
    MACOSX_BUNDLE TRUE
    WIN32_EXECUTABLE TRUE
    set_property(SOURCE main.cpp PROPERTY SKIP_AUTOMOC ON)

)

target_link_libraries(appdesktopApp
    PRIVATE Qt6::Quick Qt6::QSvgPlugin
)

install(TARGETS appdesktopApp
    BUNDLE DESTINATION .
    LIBRARY DESTINATION ${CMAKE_INSTALL_LIBDIR}
    RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR}
)
