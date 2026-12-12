# NovaAI Desktop

NovaAI is an Electron desktop assistant with OpenAI chat, Auto Write and an in-app browser.

## Features
- Chat with OpenAI using your own API key
- Auto Write with selectable writing styles
- Built-in browser
- Adjustable window transparency and always-on-top mode
- Global shortcut: Ctrl + Shift + Space
- Windows installer built automatically by GitHub Actions

## Build locally
Install Node.js 20 or newer, then run:

```bash
npm install
npm start
```

Create the Windows installer:

```bash
npm run dist
```

## OpenAI API key
Open Settings in the app and enter your own API key. The key is stored locally using Electron safeStorage when available. API usage may incur charges on your OpenAI account.

## Download the Windows installer
After a successful GitHub Actions run, open the workflow run under Actions and download the `NovaAI-Windows-Installer` artifact.
