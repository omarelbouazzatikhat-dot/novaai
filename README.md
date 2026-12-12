# NovaAI Workspace

NovaAI is an independent Windows desktop AI workspace inspired by multi-model AI workspaces. It is not affiliated with or a copy of Xenvo.

## Features
- Frameless Electron desktop window with an optional always-on-top setting
- Global shortcut: Ctrl + Shift + Space
- AI Chat with selectable models through OpenRouter
- AI Duel: send one prompt to two models and compare their answers
- Built-in browser for websites and web searches
- Adjustable window transparency
- API key stored locally using Electron safeStorage when available
- Windows installer built automatically by GitHub Actions

## Build locally
Install Node.js 20 or newer, then run:

\`\`\`bash
npm install
npm start
\`\`\`

Create the Windows installer:

\`\`\`bash
npm run dist
\`\`\`

## API key
Create an OpenRouter API key at https://openrouter.ai/keys, then open NovaAI Settings and paste it. One key can access multiple providers and models, depending on your OpenRouter account and model availability. Model pricing and free availability can change; check the provider before sending requests.

## Desktop overlay
Use the Always on Top setting to keep NovaAI above ordinary windows. This is a standard visible desktop overlay, not a stealth or screen-capture bypass. Use Ctrl + Shift + Space to hide or show the app.

## Download
After a successful GitHub Actions run, open the workflow run under Actions and download the \`NovaAI-Windows-Installer\` artifact.