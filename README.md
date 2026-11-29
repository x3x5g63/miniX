# MiniX - Clean X Reader

**English** | [简体中文](./README.zh-CN.md)

## ScreenShot

<img src="./asserts/miniX.png" alt="miniX" style="zoom:50%;" />

<img src="./asserts/miniX2.png" alt="miniX2" style="zoom:50%;" />

## Overview

**MiniX** is a lightweight, zero-dependency Chrome extension (Manifest V3) built to improve the reading experience on **X (x.com / twitter.com)**. Using pure
local CSS and minimal JavaScript, it removes right-rail clutter and transforms the timeline into a spacious, balanced, card-based reading view while preserving
core navigation and search.

## Key Features

- **20% / 70% / 10% Proportional Layout**:
  - Left navigation bar occupies `20%` of the viewport width, preserving X's native `20px` icons and labels aligned cleanly beside the feed.
  - Main feed defaults to `70%` width (adjustable from `50%` to `76%` in the popup).
  - Hides right-rail recommendations ("What's happening", "Who to follow", etc.) while reserving `10%` breathing room for bottom-right floating controls.
- **Clean Rounded Card Design**:
  - Removes outer column borders and redundant straight divider lines under the top tab bar.
  - Styles the composer (`What's happening?`), timeline banners (`Show N posts`), and individual posts as uniform `16px` rounded cards with consistent `16px`
    vertical spacing and `5%` horizontal inner padding, automatically adapting to X's Light, Dim, and Lights Out themes.
- **Floating Search Entry**:
  - Adds a native-styled Search button stacked directly above the bottom-right Grok / Chat floating buttons with an expandable search bar (or focuses the native
    search bar when already on `/search` or `/explore`).
- **Reading Comfort & `/search` Stability**:
  - Customizable post font size (`14px ~ 20px`, native `15px` by default), typography spacing toggle, and optional hiding of Grok / Chat floating drawers.
  - Styles are applied synchronously at `document_start` with virtualized-list-safe spacing and `overflow-anchor: none`, preventing layout shifts and scroll
    jumps on `/home` and `/search` while leaving `/messages`, `/i/chat`, and `/settings` untouched.

## Local Installation

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select this project folder.
4. Open or refresh `x.com`. Click the MiniX toolbar icon anytime to adjust settings live.

## Permissions & Privacy

- **`storage` permission**: Used solely to persist your local UI preferences (`chrome.storage.local`), including enabled state, feed width percentage, font
  size, typography enhancement, and floating drawer visibility.
- **Host permissions (`*://x.com/*`, `*://twitter.com/*`)**: Used strictly to inject custom reading styles and the bottom-right quick search entry on X pages.
- **Privacy Guarantee**:
  - Runs 100% locally with **no remote code**.
  - **Does not collect, track, store, or transmit** any personal data, account credentials, browsing history, or page content.
