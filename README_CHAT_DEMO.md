# CometChat React Vite Demo

A minimal, functional two-user chat application built with React + Vite + CometChat SDK.

## Features

✅ **User Selection & Login** — Choose between two demo users (Alice and Bob)  
✅ **Send/Receive Messages** — Real-time text messaging between two users  
✅ **Live Message Updates** — Messages appear instantly across browser windows  
✅ **Demo User Auto-Creation** — Demo users are auto-created on login  
✅ **Responsive UI** — Clean, intuitive chat interface with light/dark mode support  

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- A CometChat account with credentials configured in `.env`

### Setup

1. **Install dependencies** (already done):
   ```bash
   npm install
   ```

2. **Verify `.env` file** has these values:
   ```env
   VITE_COMETCHAT_APP_ID=<your-app-id>
   VITE_COMETCHAT_REGION=us
   VITE_COMETCHAT_AUTH_KEY=<your-auth-key>
   ```

3. **Start the dev server**:
   ```bash
   npm run dev
   ```
   The app opens at `http://localhost:5173/`

## How to Test

### Single Browser Window Test

1. Open http://localhost:5173/ in one tab
2. Select **Alice** and click **Sign in**
3. Open another tab at the same URL (or use DevTools opening new window)
4. Select **Bob** and click **Sign in**
5. Tab 1 (Alice): Type a message and send. It appears in Tab 2 (Bob).
6. Tab 2 (Bob): Type a message and send. It appears in Tab 1 (Alice).

### Multi-Browser Test

For a more realistic two-person experience:
1. Open `http://localhost:5173/` in **Firefox**
2. Sign in as **Alice**
3. Open `http://localhost:5173/` in **Chrome** (or another browser)
4. Sign in as **Bob**
5. Send messages back and forth between browsers

## Project Structure

```
src/
├── App.jsx                 # Main app component
├── App.css                 # Styles for chat UI
├── components/
│   └── CometChatDemo.jsx  # Chat login, messaging, UI logic
├── cometchat/
│   └── init.js            # CometChat SDK initialization
└── main.jsx               # React entry point
```

## Key Components

### CometChatDemo.jsx

The main chat component handles:
- **CometChat Initialization** — Connects to CometChat backend
- **User Selection** — Choose between Alice or Bob
- **Login Flow** — Creates demo user if needed, logs in with auth key
- **Message Sending** — Sends text messages via `CometChat.sendMessage()`
- **Message Listening** — Receives messages via `CometChat.addMessageListener()`
- **UI State** — Manages draft, messages, errors, and loading states

### init.js

Sets up the CometChat SDK:
- Creates `AppSettings` with region and presence subscription
- Initializes the SDK with your App ID
- Returns the `CometChat` object for use in components

## API Methods Used

- `CometChat.init(appId, appSettings)` — Initialize SDK
- `CometChat.login(uid, authKey)` — Log in user
- `CometChat.createUser(user, authKey)` — Create demo user
- `CometChat.sendMessage(message)` — Send a text message
- `CometChat.addMessageListener(name, listener)` — Listen for incoming messages
- `new TextMessage(receiverId, text, receiverType)` — Create a text message

## Build

Build for production:
```bash
npm run build
```

Output is in `dist/`.

## Troubleshooting

### "Set VITE_COMETCHAT_APP_ID in .env" Error

Make sure `.env` has `VITE_COMETCHAT_APP_ID` set to your App ID from the CometChat dashboard.

### "Login failed. Check auth key and user configuration."

Verify that:
- `VITE_COMETCHAT_AUTH_KEY` is set in `.env`
- The auth key is from your CometChat app
- Your CometChat app is active and not rate-limited

### Messages Not Appearing

- Open browser DevTools (F12) and check the **Console** for errors
- Verify both users are logged in
- Make sure the message listener is active
- Check that the receiver UID matches the other user's UID

### Cross-Browser Connection Issues

- Ensure both browser windows/tabs are on the same domain (`localhost:5173`)
- CometChat uses WebSocket; check your firewall allows outbound connections
- Try opening in both Chrome and Firefox for a true multi-browser test

## Next Steps

To extend this demo:

1. **Add Group Chat** — Use `CometChat.joinGroup()` and `GroupType`
2. **User Presence** — Subscribe to online/offline status with `UserListener`
3. **Message Receipts** — Track delivery/read status
4. **Typing Indicators** — Show "typing..." feedback
5. **File Sharing** — Use `MediaMessage` for images/files
6. **Rich Messaging** — Use `CustomMessage` for custom payloads

See the [CometChat Documentation](https://www.cometchat.com/documentation/javascript-chat-sdk/) for more.

## License

This demo is provided as-is for testing CometChat integration.
