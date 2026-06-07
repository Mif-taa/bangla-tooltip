<img width="362" height="270" alt="ss 3" src="https://github.com/user-attachments/assets/d2a2c90f-4008-4a5e-88f6-68b6d660d5c4" />
<img width="352" height="257" alt="ss2" src="https://github.com/user-attachments/assets/890f09f7-c8e8-41b4-8d56-e08b0ad259a9" />
<img width="352" height="247" alt="ss1" src="https://github.com/user-attachments/assets/835fa1bf-70cc-4954-8563-d0e921453e26" />
# 🇧🇩 বাংলা Tooltip — English to Bengali Chrome Extension

> Hover over any English word while reading — instantly see its Bengali meaning, part of speech, and synonyms. No tab switching. No interruptions.

---

## The Problem

As a Bengali-speaking student or reader, you constantly hit unfamiliar English words while reading articles, research papers, or PDFs. The usual workflow:

**Read → unknown word → open new tab → type in Google Translate → copy meaning → go back → lose focus**

This breaks concentration and slows reading significantly.

## The Solution

**বাংলা Tooltip** sits silently in your browser. The moment you hover over an English word and pause, a clean tooltip appears with:

- ✅ Proper **Bengali meaning** (অর্থ) — not transliteration
- ✅ **Part of speech** — noun, verb, adjective, preposition...
- ✅ **English synonyms** — matched to the correct part of speech
- ✅ Works on **any website** — articles, PDFs, research papers, news

Zero clicks. Zero tab switching. Focus stays intact.

---

## Demo

| Hover on a word | See meaning instantly |
|---|---|
| "Central" | **কেন্দ্রীয়** *(adjective)* |
| "Appreciate" | **কদর করা** *(verb)* |
| "Fulfillment" | **পরিপূর্ণতা** *(noun)* |
| "About" | **সম্পর্কে** *(preposition)* |

> 📸 *(Add your screenshots here — drag and drop into GitHub)*

---

## Features

- **Instant hover translation** — appears after ~0.4s pause, disappears when you move away
- **Proper Bengali meanings** — uses Google Translate API, rejects transliterations
- **Smart synonyms** — only shows synonyms matching the word's actual part of speech
- **Result caching** — same word is instant on second hover, no repeated API calls
- **Tooltip stays open** — move your cursor onto the tooltip without it disappearing
- **Enable/Disable toggle** — one click in the popup to pause on any page
- **Lightweight** — no frameworks, pure vanilla JS, ~8KB total

---

## Installation

Since this extension is not yet on the Chrome Web Store, install it manually in Developer Mode:

**Step 1** — Download or clone this repository
```bash
git clone https://github.com/YOUR_USERNAME/bangla-tooltip.git
```

**Step 2** — Open Chrome and navigate to:
```
chrome://extensions/
```

**Step 3** — Enable **Developer mode** (toggle in the top-right corner)

**Step 4** — Click **"Load unpacked"** and select the `bangla-tooltip` folder

**Step 5** — The 🇧🇩 icon appears in your toolbar. You're done!

---

## How It Works

```
User hovers over word
        │
        ▼ (420ms pause)
  content.js detects word
        │
        ▼
  Sends message to background.js (service worker)
        │
        ├──▶ Google Translate API → Bengali meaning
        │
        └──▶ Free Dictionary API → part of speech + synonyms
                                        │
                                        ▼
                              Result cached in memory
                                        │
                                        ▼
                              Tooltip rendered on page
```

The translation happens in a **background service worker** (not the content script), which avoids browser CORS restrictions and keeps the page fast.

---

## Tech Stack

| Component | Technology |
|---|---|
| Extension platform | Chrome Extension **Manifest V3** |
| Content injection | Content Script (Vanilla JS) |
| API calls | Background Service Worker |
| Translation | Google Translate API (free, no key) |
| Dictionary data | [Free Dictionary API](https://dictionaryapi.dev/) |
| Styling | Plain CSS with CSS animations |
| Storage | Chrome Storage API (toggle state) |

---

## Project Structure

```
bangla-tooltip/
├── manifest.json       # Extension config (MV3)
├── background.js       # Service worker — handles all API calls
├── content.js          # Injected into every page — hover detection & tooltip
├── tooltip.css         # Tooltip styling
├── popup.html          # Extension popup (enable/disable toggle)
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## Why Background Service Worker?

Chrome's Manifest V3 security model blocks content scripts from making cross-origin network requests directly. All API calls are routed through `background.js` (a service worker) which has permission to call external APIs. The content script and background worker communicate via `chrome.runtime.sendMessage`.

---

## Limitations & Known Issues

- Works on websites opened in Chrome — not in standalone PDF readers (Adobe, Foxit, etc.)
- PDFs opened via `chrome://` or browser-based viewers work fine
- Google Translate occasionally transliterates uncommon proper nouns — nothing can be done for those
- Requires internet connection for first-time word lookup (subsequent hovers use cache)

---

## Roadmap

- [ ] Publish to Chrome Web Store
- [ ] Firefox support (WebExtensions API)
- [ ] Saved vocabulary list with export
- [ ] Example sentences in Bengali
- [ ] Offline mode with bundled dictionary

---

## Contributing

Pull requests are welcome. For major changes, open an issue first.

```bash
git clone https://github.com/YOUR_USERNAME/bangla-tooltip.git
cd bangla-tooltip
# Load unpacked in chrome://extensions/ for development
# Edit files → click the refresh icon on the extension card to reload
```

---

## Author

**Rishta** — CSE student at CUET, AI/NLP researcher  
Built out of personal frustration while reading English research papers 📖

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.

---

*If this helped you, consider giving it a ⭐ on GitHub!*
