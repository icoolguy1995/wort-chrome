# Wort · German on X

Hover over a German word on X to see its literal meaning and how it’s used in the sentence. Hold **Shift** for grammar and a bilingual example. Wort runs Gemini Nano in desktop Chrome, with no API key or separate server.

## Try it

> Sie **kündigte** ihren Besuch **an**.

Hover over **kündigte** or **an**. Wort looks for the separated parts of *ankündigen* and sends them together to Nano. A typical reading is **to announce** for the infinitive and **announced** in this sentence.

Wort has a specific rule for *ankündigen*. Other separable verbs and idioms rely on the model’s interpretation. Translations and grammar can be wrong.

## Install

1. Use a desktop Chrome installation that supports [Gemini Nano and the Prompt API](https://developer.chrome.com/docs/ai/prompt-api). Check [Chrome’s hardware and storage requirements](https://developer.chrome.com/docs/ai/get-started) before downloading the model.
2. [Download the ZIP](https://github.com/icoolguy1995/wort-chrome/archive/refs/heads/main.zip) and extract it, or clone this repository. Keep the folder in a permanent location.
3. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the folder containing `manifest.json`. No build step is needed.
4. Open **Wort** from Chrome’s extensions menu. If prompted, click **Set up** and keep the window open until Gemini Nano shows **Ready**. The first download needs an internet connection.
5. Refresh [X](https://x.com) and hover over a word in a German post. If Chrome asks for activation, click **Enable Gemini Nano on X**.

## Controls

| Action | Result |
| --- | --- |
| Hover over a word | Literal and contextual translations |
| Hold Shift while hovering | Dictionary form, grammar, usage and an example in German and English |
| Hold Option on Mac or Alt on Windows/Linux | Translate the full post |
| Click the speaker | Hear the word using a local German voice |
| Click the star | Save or remove a vocabulary entry |
| Press Esc | Dismiss the card |

Open Wort’s toolbar popup to review saved words, change the hover delay, adjust the AI session timeout or pause Wort on X.

## Privacy and permissions

Wort runs on `x.com` and `www.x.com`. It reads post text to identify the hovered word and its sentence. Full-post mode passes the entire post to Chrome’s on-device model. Wort makes no calls to a remote translation service.

The `storage` permission lets Wort keep preferences and saved vocabulary in `chrome.storage.local`. Saved explanations can include excerpts from posts. Each X tab also caches up to 200 responses in memory. Hiding the tab clears that cache and releases Wort’s model session. Chrome controls when the model leaves memory.

## Troubleshooting

- **No card appears.** Refresh X after installing or updating. Open Wort on the X tab and check that **On X** is enabled and the popup reports a connection. Try plain post text away from links.
- **Nano is ready but translation fails.** Choose **Open in a tab** in Wort’s popup. Leave that settings tab open and hover again so Wort can use the model from the extension page.
- **No pronunciation.** Install a local German voice in your operating system’s speech settings.
- **Updating a local copy.** Pull the latest changes or replace the extracted files in the same folder. Click the reload icon on Wort at `chrome://extensions`, then refresh X.

## Contributing

Issues and pull requests are welcome. For translation bugs, include a short example sentence, the word you hovered over and the expected meaning. Remove personal information before posting.

Edit `models.js` for prompts and sentence selection, `reader.js` for the hover card, or `settings.html` and `settings.js` for setup and vocabulary. Reload the extension and test hover, Shift, full-post translation and saving a word before submitting changes.

## License

[MIT](LICENSE)
