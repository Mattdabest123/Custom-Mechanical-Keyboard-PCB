# KB84 keyboard firmware

ZMK firmware for a custom 84-key nRF52840 keyboard. The owner is an EE student on a Mac: explain steps plainly, do the coding.

**The board is not built yet.** Never say something works on hardware until the owner has tested it and reported the result.

- Full brief: `firmware/KB84_firmware_prompt.md` in the PCB repo (`~/TKL-Keyboard-PCB`).
- Scope: main board only, Milestones 0 to 5. Do not start the brief's "Later" section until told to.
- Added by the owner on 2026-12-26: key macros and fingerprint text, set from software. So far this is a simulator demo only. Plan and security review: `docs/macros-and-fingerprint.md`. Ask before starting its firmware.

## Working rules

- One milestone at a time. Stop after each and report what was built, what was verified, and what the owner must do.
- The pin and LED tables come from the finished PCB. If something conflicts with them, stop and ask.
- Check ZMK and Zephyr names in `workspace/`. Many online guides use the old board format.
- Commit locally after each milestone. Push only when asked.
- Ask before any system-wide install and before erasing or flashing a chip.
- Never hide build warnings or skip a failing check.
- Never put a real password in code, logs or commits.

## Commands

| Task | Command |
|---|---|
| Install tools and sources (all inside this folder) | `scripts/setup.sh` |
| Clean build of a ZMK board | `scripts/build.sh nice60//zmk` |
| Rebuild the browser simulator (a mock-up, not the firmware) | `python3 scripts/make_simulator.py`, then `open simulator/index.html` |
| Test the simulator's keyboard logic (`simulator/boards.js`) | `node tests/boards.test.js` |
| Refresh the list of keyboards VIA supports | `python3 scripts/update_via_list.py`, then rebuild the simulator |
| Use the tools by hand | `source scripts/env.sh`, then `cd workspace` |

- ZMK is pinned in `config/west.yml` (Zephyr 4.1, SDK 0.17.0). `.github/workflows/build.yml` must use the same commit.
- `workspace/` holds the downloaded sources. Never edit them; setup can overwrite them.
- `workspace/config` is a link to `config/`. The workspace is a subfolder so Zephyr's `zephyr/` folder doesn't clash with this project's own.

## Hardware facts

- **Module:** Ebyte E73-2G4M08S1C (nRF52840, 1 MB flash, 256 KB RAM). No UF2 bootloader. Flashed over SWD, app at 0x0, settings at the end of flash.
- **Power:** VDD and VDDH both at 3.3 V. Never enable REG0 DC/DC. Keep REG1 DC/DC off until Ebyte's manual confirms the module has the inductors.
- **Read protection:** never enable APPROTECT. On newer nRF52840 revisions an erased `UICR.APPROTECT` means *locked*, and Zephyr's default startup code copies that value. The flashed image must set it to the "disabled" value.
- **Clock:** 32.768 kHz crystal on P0.00/P0.01.
- **Battery:** one LiPo cell charged to about 4.1 V, so 4.1 V = 100%.
- No USB connector or status LED on the main board. Debug through SWD (RTT) and Bluetooth.
- Backlight LEDs, screen and light sensor may be missing. Firmware must still work.

### Pins

| Signal | Pin | Notes |
|---|---|---|
| ROW0 to ROW5 | P0.28, P0.29, P0.30, P0.31, P0.02, P0.03 | Inputs, active high, internal pull-down |
| SPI SCK / MOSI | P0.17 / P0.20 | Shared by 595s and screen, no MISO |
| COL_LATCH | P0.22 | 595 RCLK, used as active-low chip select, idle high |
| DISP_CS | P0.24 | Active high, 100k pull-down |
| I2C SDA / SCL | P0.13 / P0.15 | 2k pull-ups fitted |
| LED_SDB | P1.00 | High = LED driver on, pull-down fitted |
| BAT_SENSE | P0.04 (AIN2) | 1M / 1M divider + 100 nF |
| CHG_N | P1.04 | Low = charging, 100k pull-up fitted |
| MODE | P1.06 | Needs internal pull-up. Open = Bluetooth |
| FP_TX / FP_RX | P0.06 / P0.08 | UART 57600. TX is nRF to sensor |
| FP_WAKE | P0.12 | Fingerprint touch interrupt |
| FP_EN | P1.02 | Keep low for now |
| NP_DET | P1.09 | Low = numpad attached |
| NP_INT | P1.10 | Active low |
| NP_EN | P0.07 | Keep low for now |
| RESET | P0.18 | `gpio-as-nreset` |
| Unused | P0.05, P0.26, P1.11, P1.13, P0.09, P0.10 | Leave alone |

### Matrix, LEDs, I2C, screen

- 6 rows x 17 columns, 84 keys, `col2row`. Columns come from three chained 74HC595s (`zmk,gpio-595`, `ngpios = <24>`). `&shifter N` = COL N.
- The 595 driver writes nothing at startup, so columns are random until the first write.
- Don't pair SPI and I2C instances that share a peripheral (spi0/i2c0, spi1/i2c1).
- LED driver: IS31FL3737B at 0x50, ISET 20k. CS pins feed anodes, SW pins sink cathodes. SW1-SW7 and CS1-CS12 used.
- LED PWM address (confirm in the datasheet before use): `(SW-1)*0x10 + offset`, offset 0-5 for CS1-CS6 and 8-13 for CS7-CS12.
- Light sensor: VEML7700 at 0x10. Zephyr 4.1 has a driver.
- Screen: nice!view (160 x 68), node label `nice_view_spi`, `cs-gpios` index 0 = screen, index 1 = 595s.
- Key, LED and position table: `hardware/keymap_led_map.csv`. Generate code from it; never retype it.
