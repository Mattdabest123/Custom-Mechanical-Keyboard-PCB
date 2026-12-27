# Custom Mechanical Keyboard PCB (KB84)

KB84 is a custom **84-key wireless TKL mechanical keyboard**, designed in KiCad. The nRF52840 wireless module is soldered straight onto the board, so there is no separate dev board inside.

![Top of the KB84 main board](images/main-board-top.png)

> **Status: work in progress.** The main board is designed and routed, but it hasn't been manufactured or tested yet. The firmware isn't written yet. Please don't order this board until it has been proven to work.
>
> You can already [try a simulator of the keyboard in your browser](#software-try-the-keyboard-in-your-browser).

## Features

**On the main board**

- 84 keys in a TKL layout, for soldered Cherry MX switches and PCB-mount stabilizers
- Bluetooth from an nRF52840 module, with a planned 2.4 GHz USB dongle mode
- Rechargeable lithium battery, with charging over USB-C
- White backlight with a separate LED under every key

**Add-ons the main board has connections for**

- Fingerprint sensor that types a stored password when it recognizes you
- nice!view display in the top-right corner
- Light sensor for automatic backlight brightness
- Numpad that attaches magnetically
- Small separate board for the USB-C port, power switch and mode switch (needed for charging and wired use)

**Planned in firmware (ZMK)**

- Automatic Mac and Windows detection, so the bottom row matches the computer
- Alt works as Command on a Mac
- Web app for controlling the backlight

## How it works

```mermaid
flowchart LR
    USB[USB-C board] --> CHG[Charger<br>BQ24079]
    BAT[Lithium battery] <--> CHG
    CHG --> REG[3.3 V regulator<br>RT9080]
    REG --> MCU[Wireless module<br>E73, nRF52840]
    USB <-->|USB data| MCU
    CHG --> LED[LED driver<br>IS31FL3737B]
    MCU -->|I2C| LED --> LEDS[84 white LEDs]
    MCU -->|SPI| SR[3 shift registers<br>74HC595] --> KEYS[84 keys<br>6 rows x 17 columns]
    KEYS --> MCU
    MCU <--> ADD[Add-ons: fingerprint, display,<br>light sensor, numpad]
```

The module doesn't have enough free pins for a full key matrix. Three shift registers drive the 17 columns, so the keys need only 6 row inputs and 3 control lines.

## Main parts

| Job | Part |
|---|---|
| Processor and radio | Ebyte E73-2G4M08S1C (nRF52840) |
| Battery charger | TI BQ24079 |
| 3.3 V regulator | Richtek RT9080-33 |
| LED driver | Lumissil IS31FL3737B |
| LEDs | 84 × XL-3216UWC-FB, shining up through the board |
| Key columns | 3 × 74HC595 |
| Key diodes | 84 × 1N4148W |

The board is 353 × 129 mm with 4 layers: signals, ground, 3.3 V, signals. All the surface-mount parts are on the bottom, except the light sensor and its capacitor.

![Bottom of the KB84 main board](images/main-board-bottom.png)

## Software: try the keyboard in your browser

The KB84 simulator is a web page that shows how the finished keyboard is planned to work. You don't need the keyboard, and there's nothing to install.

You can:

- type on an on-screen KB84, using your mouse or your own keyboard
- **set key macros:** choose a key such as F3 and the text it should type
- **try the fingerprint sensor:** give each finger its own text, then touch the simulated sensor
- switch between Mac and Windows mode, Bluetooth slots and backlight levels
- see what happens when the battery is low or a part is missing

> The simulator is a demo. It can't connect to a real keyboard, and the firmware for macros and the fingerprint sensor isn't written yet. **Don't enter real passwords.**

### Download and open it

The software is in this repo, in the [`simulator`](simulator) folder. The [`KB84-Software`](https://github.com/Mattdabest123/Custom-Mechanical-Keyboard-PCB/tree/KB84-Software) branch has the software without the PCB files, so it's the smaller download.

1. **[Download the software (ZIP)](https://github.com/Mattdabest123/Custom-Mechanical-Keyboard-PCB/archive/refs/heads/KB84-Software.zip)**.
2. Unzip the file. On a Mac, double-click it. On Windows, right-click it and choose **Extract All**.
3. Open the unzipped folder, then the `simulator` folder.
4. Double-click `index.html`. The simulator opens in your web browser.

To download it from the GitHub page instead, click the **main** button above the file list, choose **KB84-Software**, then click **Code** and **Download ZIP**.

### Try a macro

1. Click **F3** on the on-screen keyboard. Its example text appears under **What the computer receives**.
2. Clicking the key also opens its settings under **Macros**. Change the text and click **Save to keyboard**.
3. Click **F3** again to see your own text.

### Try the fingerprint sensor

1. Choose a finger, click **Add this finger**, then click **Touch** twice.
2. Enter some text for that finger and click **Save**.
3. Click **Fn** on the on-screen keyboard to hold it down, then click **Touch**.

## What's in this repo

| Path | Contents |
|---|---|
| [`KB84_Main/`](KB84_Main) | KiCad project: schematic, board, symbols and footprints |
| [`KB84_Main/fab/schematic.pdf`](KB84_Main/fab/schematic.pdf) | Schematic you can read without KiCad |
| [`KB84_Main/fab/`](KB84_Main/fab) | Gerbers, parts lists (BOM) and placement files (CPL) |
| [`paper_fit_check_1to1.pdf`](KB84_Main/fab/paper_fit_check_1to1.pdf) | Full-size paper print for checking that parts fit |

The `_first_test` parts list and placement file leave out most of the add-on parts, for testing the main board by itself.

To open the design, use KiCad 7 or newer and open `KB84_Main/KB84_Main.kicad_pro`.

## Progress

- [x] Main board schematic
- [x] Main board layout and routing
- [ ] Final electrical and design rule checks in KiCad 10
- [ ] Order and test the main board
- [ ] USB-C board, numpad and numpad port
- [ ] ZMK firmware
- [ ] Case
- [ ] Backlight web app

## Safety

Lithium battery plugs aren't all wired the same way. On `J_BAT1`, pin 1 is **positive**. Check your battery with a multimeter before plugging it in.
