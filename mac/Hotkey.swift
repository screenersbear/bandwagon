// Control-Option-N from any app: Bandwagon comes forward with the jot box ready. A Carbon hot key, so it needs no
// Accessibility permission and never reads other keys.
import Carbon

final class Hotkey {
    private var ref: EventHotKeyRef?
    private static var action: (() -> Void)?

    init(_ action: @escaping () -> Void) {
        Hotkey.action = action
        var type = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
        InstallEventHandler(GetApplicationEventTarget(), { _, _, _ in
            DispatchQueue.main.async { Hotkey.action?() }
            return noErr
        }, 1, &type, nil, nil)
        let id = EventHotKeyID(signature: OSType(0x4257_4147), id: 1) // "BWAG"
        RegisterEventHotKey(UInt32(kVK_ANSI_N), UInt32(controlKey | optionKey), id, GetApplicationEventTarget(), 0, &ref)
    }
}
