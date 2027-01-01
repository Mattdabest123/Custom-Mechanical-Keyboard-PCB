# Keyboard simulator for every VIA keyboard, plus the KB84 PCB

See any of the **2,064 custom keyboards [VIA](https://usevia.app) supports** in your browser. Look yours up by name or plug it in, and the keyboard on screen changes to match it.

### ▶ [Try the simulator](https://mattdabest123.github.io/Custom-Mechanical-Keyboard-PCB/simulator/)

Nothing to install. It's free and works on phones too.

![Looking up a Keychron Q10 in the simulator, then turning on the wave light effect](images/simulator-demo.gif)

This repo is also the home of the **KB84**, an open 84-key wireless keyboard PCB designed in KiCad. The simulator shows it by default.

**Have a VIA keyboard?** Finding a plugged-in keyboard hasn't been tested on a real one yet. Please [try it](https://mattdabest123.github.io/Custom-Mechanical-Keyboard-PCB/simulator/) and [tell me how it went](https://github.com/Mattdabest123/Custom-Mechanical-Keyboard-PCB/issues/new).

| I want to... | Go to |
|---|---|
| See my own keyboard in the simulator | [Use your own keyboard](#use-your-own-keyboard) |
| Know what the software does | [Software features](#software-features) |
| Look at the keyboard PCB | [The KB84 keyboard](#the-kb84-keyboard) |
| See the skills behind this project | [Skills I learned](#skills-i-learned) |

## Use your own keyboard

**Plug it in (Chrome or Edge on a computer)**

1. Open [the simulator](https://mattdabest123.github.io/Custom-Mechanical-Keyboard-PCB/simulator/) and click **Keyboard: KB84** near the top.
2. Click **Find my keyboard** and choose yours from the browser's list.
3. The keyboard on screen changes to your layout, with labels read from your keyboard's own settings.

After you've allowed it once, the simulator switches to that keyboard whenever you plug it in with the page open.

**Look it up by name (any modern browser)**

1. Click **Keyboard: KB84**, then type part of the name, such as `keychron v1`.
2. Pick it from the list. If your keyboard comes in different versions, such as ANSI or ISO Enter, choose yours below the list.

**Good to know**

- It works with keyboards in VIA's public collection. Ordinary office keyboards and laptop keyboards aren't in it.
- VIA's layouts don't include what's printed on the keys. When you look a keyboard up by name, the labels are a guess. If the shape is too unusual to guess, the keys stay blank until you plug it in.
- The simulator only **reads** from your keyboard. Macros and light effects happen on screen and don't change the real thing. To change your keyboard, use [VIA](https://usevia.app).
- Finding a plugged-in keyboard has been tested with a simulated device, but not yet with a real one. If yours doesn't work, please [open an issue](https://github.com/Mattdabest123/Custom-Mechanical-Keyboard-PCB/issues).
- Picking a new keyboard needs internet, because its layout loads from VIA's site. The last one you used is remembered.

## Software features

![The simulator showing a Keychron Q10, a split-layout keyboard with a knob](images/software-any-keyboard.png)

**For every keyboard**

| Feature | What it does |
|---|---|
| **Your layout on screen** | Draws the real shape of your keyboard, including split and angled layouts, ISO Enter, number pads and knobs |
| **Live typing** | Click keys or type on your own keyboard. The keys move, and a box shows what the computer would receive |
| **Fn layers** | With your keyboard plugged in, holding its Fn key on screen uses its real Fn layer |
| **Macros** | Give keys such as F1 to F12 or Home some text to type. Each keyboard keeps its own |
| **Light effects** | Solid, Wave, Breathe, Ripple and Twinkle, worked out separately for every key |
| **Tutorial** | A small character who naps on the keyboard wakes up and walks you through it. The page goes dark except for the part he's explaining |
| **Light and dark mode** | Follows your computer's setting until you choose |
| **Accessibility** | Works without a mouse, on small screens, and with reduced motion turned on |

![The tutorial, with everything dark except the Fn key and the small screen](images/software-tutorial.png)

**Only for the KB84**

| Feature | What it does |
|---|---|
| **Fingerprint sensor** | Give each finger its own text, then touch the simulated sensor to type it |
| **Built-in screen** | Shows the Bluetooth slot, Mac or Windows mode, battery, Caps Lock and Fn shortcuts |
| **Bluetooth and Mac/Windows** | Switch between five slots, each with its own Mac or Windows mode |
| **What-if controls** | Change the battery level or room light, or unplug parts, and see how the keyboard would react |
| **Inside the hardware** | Shows the key matrix, LED registers and a firmware log while you type |

> The simulator is a demo. The KB84's own firmware isn't written yet. **Don't enter real passwords.**

### Use it offline

The [online version](https://mattdabest123.github.io/Custom-Mechanical-Keyboard-PCB/simulator/) is the easiest way to use it. To keep a copy on your computer:

1. **[Download the software (ZIP)](https://github.com/Mattdabest123/Custom-Mechanical-Keyboard-PCB/archive/refs/heads/KB84-Software.zip)** and unzip it.
2. Open the `simulator` folder and double-click `index.html`. To use a plugged-in keyboard, open it in Chrome or Edge.

The ZIP comes from the [`KB84-Software`](https://github.com/Mattdabest123/Custom-Mechanical-Keyboard-PCB/tree/KB84-Software) branch, which leaves out the PCB files, so it's a smaller download.

### Try a macro

1. Click **F3** on the KB84. Its example text appears under **What the computer receives**.
2. Clicking the key also opens its settings under **Macros**. Change the text and click **Save to keyboard**.
3. Click **F3** again to see your own text.

### Try the fingerprint sensor

1. Choose a finger, click **Add this finger**, then click **Touch** twice.
2. Enter some text for that finger and click **Save**.
3. Click **Fn** on the on-screen keyboard to hold it down, then click **Touch**.

### Credits

Keyboard names and layouts come from [VIA's open-source keyboard collection](https://github.com/the-via/keyboards) (GPL-3.0). This repo keeps only the names and IDs. Layouts load from VIA's site when you pick a keyboard. This project isn't made or endorsed by VIA or any keyboard brand.

## The KB84 keyboard

KB84 is a custom **84-key wireless TKL mechanical keyboard**, designed in KiCad. The nRF52840 wireless module is soldered straight onto the board, so there is no separate dev board inside.

![Top of the KB84 main board](images/main-board-top.png)

> **Status: work in progress.** The main board is designed and routed, but it hasn't been manufactured or tested yet. The firmware isn't written yet. Please don't order this board until it has been proven to work.

### Hardware features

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

### How it works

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

### Main parts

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

## Skills I learned

| Skill | What I did |
|---|---|
| **Hardware and software integration** | Connected a browser app to physical keyboards over USB (WebHID). Tested with a simulated device, not yet with a real one |
| **Embedded firmware tools** | Set up a repeatable ZMK and Zephyr build environment for the nRF52840. The keyboard's own firmware isn't written yet |
| **Simulation and prototyping** | Built a simulator to try key layers, macros, lighting and battery behavior before the hardware exists |
| **JavaScript and Python** | Used JavaScript for the simulator and Python scripts to generate the page and update the keyboard list |
| **Git and GitHub** | Used branches, merges and GitHub Pages to develop and publish the project |
| **User-focused design** | Added a tutorial, phone layout, keyboard-only use and reduced-motion support |

Claude Code, an AI coding tool, wrote most of the code. I set the requirements and directed the design. For the PCB skills, see [TKL-Keyboard-PCB](https://github.com/Mattdabest123/TKL-Keyboard-PCB#skills-i-learned).

## What's in this repo

| Path | Contents |
|---|---|
| [`simulator/`](simulator) | The keyboard simulator, also [online](https://mattdabest123.github.io/Custom-Mechanical-Keyboard-PCB/simulator/) |
| [`KB84_Main/`](KB84_Main) | KiCad project: schematic, board, symbols and footprints |
| [`KB84_Main/fab/schematic.pdf`](KB84_Main/fab/schematic.pdf) | Schematic you can read without KiCad |
| [`KB84_Main/fab/`](KB84_Main/fab) | Gerbers, parts lists (BOM) and placement files (CPL) |
| [`paper_fit_check_1to1.pdf`](KB84_Main/fab/paper_fit_check_1to1.pdf) | Full-size paper print for checking that parts fit |

The `_first_test` parts list and placement file leave out most of the add-on parts, for testing the main board by itself.

To open the design, use KiCad 7 or newer and open `KB84_Main/KB84_Main.kicad_pro`.

## KB84 progress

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
