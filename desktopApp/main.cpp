#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QQmlContext>

#include "sources/pagemgr/pagemgr.h"

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);
    Pages pageMgr;

    QQmlApplicationEngine engine;
    QObject::connect(
        &engine,
        &QQmlApplicationEngine::objectCreationFailed,
        &app,
        []() { QCoreApplication::exit(-1); },
        Qt::QueuedConnection);

    engine.rootContext()->setContextProperty("pageMgr", &pageMgr);
    engine.loadFromModule("desktopApp", "Main");

    return QGuiApplication::exec();
}
