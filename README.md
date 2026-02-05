# Pixel Tabby

A pixel art orange tabby cat tamagotchi you can install on your phone like a real app.

**Play it now: https://karencattie.github.io/pixel-tabby/**

![Pixel Tabby Screenshot](icons/icon-512.png)

## Install on Your Phone

### Android
1. Open **https://karencattie.github.io/pixel-tabby/** in Chrome
2. Tap the **three-dot menu** (top right)
3. Tap **"Add to Home Screen"** or **"Install app"**
4. Tap **Install** to confirm
5. The app now appears on your home screen with the tabby cat icon

### iPhone / iPad
1. Open **https://karencattie.github.io/pixel-tabby/** in **Safari** (this does not work in Chrome on iOS)
2. Tap the **Share button** (square with an arrow at the bottom of the screen)
3. Scroll down and tap **"Add to Home Screen"**
4. Tap **Add** in the top right
5. The app now appears on your home screen with the tabby cat icon

### Desktop
1. Open **https://karencattie.github.io/pixel-tabby/** in Chrome or Edge
2. Click the **install icon** in the address bar (or go to menu → "Install Pixel Tabby")
3. The app opens in its own window like a desktop app

## How to Play

Take care of your pixel tabby cat by keeping three stats healthy:

| Stat | What it does |
|------|-------------|
| **Hunger** | Decreases over time. Feed your cat to fill it up |
| **Happiness** | Decreases over time. Play with your cat to boost it |
| **Energy** | Decreases over time. Put your cat to sleep to restore it |

### Actions

- **Feed** — Gives your cat a fish. Restores hunger, costs nothing
- **Play** — Chase the yarn ball! Restores happiness, costs some energy and hunger
- **Sleep** — Take a cat nap. Restores energy with a calming lullaby
- **Tap the screen** — Pet your cat to hear it purr and see hearts float up

### Things to Know

- Stats slowly drain over time, even when the app is closed — check back regularly
- If stats drop too low, your cat turns grey and sad — take care of it!
- When your cat is happy, its eyes sparkle and it purrs contentedly
- The app works **fully offline** after the first visit
- Your cat's stats are saved automatically — close and reopen anytime
- Sound effects can be muted with the speaker button in the top right

## Tech

Single-page app built with vanilla HTML, CSS, and JavaScript. No frameworks or dependencies.

- Pixel art rendered on a 32x32 `<canvas>` scaled up with `image-rendering: pixelated`
- Sound effects synthesized in real-time using the Web Audio API
- Offline support via Service Worker with cache-first strategy
- Installable as a PWA via `manifest.json`
