# Key macros and fingerprint text

**Status:** working in the browser simulator only. No firmware exists for either feature, and nothing has been tested on hardware.

## What they do

| Feature | Behavior |
|---|---|
| Key macro | Pressing a chosen key by itself types saved text. With Fn, Shift, Ctrl, Alt or Command held, the key works normally. |
| Fingerprint | A recognized finger types that finger's saved text. By default, Fn must be held. |

Limits for both: 200 characters, using only characters on a US keyboard, plus Enter and Tab. A keyboard sends key presses, not letters, so it can't type characters like "é" directly.

## What the firmware needs

1. **Macro storage.** ZMK's built-in macros are fixed when the firmware is built. Changing them from software needs a custom ZMK behavior that reads text from the settings area in flash.
2. **A link to the setup page.** The main board has no USB, so this has to be Bluetooth at first. ZMK Studio's Bluetooth service requires an encrypted connection, which is a good model. Its messages only cover core functions, behaviors and the keymap, so macro text needs its own.
3. **A fingerprint driver** for the Grow R503 (UART at 57600, FP_EN for power, FP_WAKE for touch).

Suggested order: Milestones 1 and 2 first, then macros, then the fingerprint sensor.

## Security review: fingerprint text

This is a convenience feature, not a secure password vault.

| Risk | Why | Plan |
|---|---|---|
| Text goes to the wrong place | The keyboard can't see which window is active. A touch could type a password into a chat. | Require Fn by default. |
| Someone reads the chip | Read protection stays off during development, so anyone with a programmer can read saved text from flash. | Never save a real password on a development board. Decide on read protection before real use. |
| Someone fakes the sensor | The sensor only sends "match" over plain wires. A device on that connector could send the same message. | Can't be fully fixed with this sensor. Treat physical access as full access. |
| Setup link is misused | Whoever can write settings could replace or read the text. | Encrypted, paired link only. Fingerprint text can be written or deleted, never read back. Require a key press on the keyboard to unlock changes. |
| Text leaks through logs or files | Logs, browser storage and commits get shared. | Log only the character count. The demo keeps fingerprint text in memory only. |
| Guessing with many fingers | Repeated tries raise the chance of a false match. | Lock for 30 seconds after 5 misses. |

**Before real use, the owner decides:** whether to store real passwords at all, or only low-risk text such as a username. A password manager is safer for important accounts.
