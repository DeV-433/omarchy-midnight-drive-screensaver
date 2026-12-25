import QtQuick

ShaderEffect {
    // Allow for Qt timer overhead on the 120 Hz panel.
    property int fps: 32
    property real time: 0
    property real elapsed: 0
    // Smooth millisecond jitter without accumulating drift after a stall.
    onTimeChanged: {
        const next = elapsed + 1 / 30
        elapsed = Math.abs(time - next) > 0.08 ? time : next + (time - next) * 0.18
    }
    property var colors: ({})
    property color dusk: colors.background ?? "#160130"
    property color violet: colors.accent ?? "#976da9"
    property color rose: colors.bright_magenta ?? "#f99cee"
    property color ice: colors.cyan ?? "#e4c6ff"
    property color gold: colors.yellow ?? "#ffcde1"
    property real aspect: width / Math.max(1, height)
    property real pixel: 1 / Math.max(1, height)

    blending: false
    fragmentShader: "drive.frag.qsb"
}
