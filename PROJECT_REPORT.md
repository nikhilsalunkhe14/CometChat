# CometChat React/Vite Demo Project Report

## Project summary
A React + Vite demo application integrating the CometChat JavaScript SDK for a simple two-user chat experience. The app supports CometChat initialization, direct login for hardcoded demo users (`alice` and `bob`), sending text messages, and receiving messages with correct sender attribution.

## Key goals
- Demonstrate CometChat SDK integration in a React/Vite app
- Provide a minimal login flow for two demo users
- Support real-time message send and receive
- Preserve diagnostic logging for debugging
- Fix message ownership attribution for incoming messages

## Technology stack
- React 19
- Vite 8
- CometChat SDK: `@cometchat/chat-sdk-javascript` v4.1.10
- CometChat UI kit dependency installed: `@cometchat/chat-uikit-react` v6.5.0
- ESLint for linting

## Package scripts
- `npm run dev` — Launch Vite dev server
- `npm run build` — Build production assets
- `npm run lint` — Run ESLint
- `npm run preview` — Preview built app

## Important files

### `src/cometchat/init.js`
- Initializes CometChat using `CometChat.init(appId, appSetting)`
- Uses `AppSettingsBuilder().subscribePresenceForAllUsers().setRegion(region)`
- Throws an error when `APP_ID` is missing
- Exposes `initCometChat(appId, region)` for the app to call on load

### `src/components/CometChatDemo.jsx`
- Main chat demo component
- Hardcoded demo users: `alice` and `bob`
- Loads env vars:
  - `VITE_COMETCHAT_APP_ID`
  - `VITE_COMETCHAT_REGION`
  - `VITE_COMETCHAT_AUTH_KEY` or `VITE_COMETCHAT_API_KEY`
- Tracks state for login readiness, current user, messages, draft, status, error and sending flag
- Handles CometChat login with `CometChat.login(uid, AUTH_KEY)`
- Sends text messages with `new CometChat.TextMessage(peerUser.uid, text, CometChat.RECEIVER_TYPE.USER)`
- Adds a `CometChat.MessageListener` for incoming text messages
- Displays chat UI and message history

### `src/App.jsx`
- Renders the main `CometChatDemo` component inside a simple app shell

### `.env.example`
- Shows required CometChat environment variables:
  - `VITE_COMETCHAT_APP_ID`
  - `VITE_COMETCHAT_REGION`
  - `VITE_COMETCHAT_AUTH_KEY`

## Environment setup
Create a `.env` file in the project root with the following values:
```env
VITE_COMETCHAT_APP_ID=your_cometchat_app_id
VITE_COMETCHAT_REGION=your_cometchat_region
VITE_COMETCHAT_AUTH_KEY=your_cometchat_auth_key
```
Then run:
```bash
npm install
npm run dev
```

## Login flow
1. App initializes CometChat in `useEffect` inside `CometChatDemo`
2. User selects either `Alice` or `Bob` from the dropdown
3. On click, `handleLogin` validates readiness and auth key
4. It calls `CometChat.login(userInfo.uid, AUTH_KEY)`
5. On success, the app stores `loggedInUser` and clears messages

## Message send flow
1. User types a message and clicks `Send`
2. `handleSend` creates a `CometChat.TextMessage`
3. Sends the message using `CometChat.sendMessage(message)`
4. App adds the outgoing message to local state for display

## Message receive flow and fix
The receiving logic was updated to ensure correct sender attribution by:
- using `message.getSender?.()` and `message.getReceiver?.()` when available
- falling back to `message.sender`, `message.receiver`, and raw payload fields
- parsing `message.getRawMessage?.()` or `message.getData?.()` for nested `entities.sender.entity` and `entities.receiver.entity`
- determining incoming status by comparing `senderUid` and `receiverUid` to the logged-in user
- handling ambiguous payloads where both sender and receiver appear as the current user

This fix prevents received messages from incorrectly showing as if sent by the logged-in user.

## Debugging and diagnostics
- The app logs initialization parameters and readiness state
- Login attempts log UID, auth key length, and auth key type
- Incoming message listener logs detailed payload metadata including sender/receiver IDs, names, and raw message entities
- Errors during init, login, send, and message listener execution are logged and surfaced to the UI

## Known behavior
- Demo supports only 1:1 chat between two hardcoded users
- Message history is stored in local React state only (not persisted)
- The current user can log in as `alice` or `bob`
- If `VITE_COMETCHAT_AUTH_KEY` is missing, login is blocked and a UI hint appears

## Production readiness notes
- The current implementation is a demo prototype, not a full product
- It is useful for validating CometChat initialization, login, send/receive, and listener handling
- Real production usage should add:
  - server-side authentication & token exchange
  - persistent conversation storage
  - user management instead of hardcoded demo UIDs
  - better error handling / retry logic
  - UI styling and accessibility improvements

## Summary of what was accomplished
- Created a minimal React/Vite chat demo using CometChat
- Implemented app initialization, login, sending and receiving messages
- Added robust fallback parsing for CometChat message payloads
- Fixed the message ownership bug so incoming messages show the actual sender
- Preserved comprehensive diagnostics to support debugging and verification

## Project structure
- `src/`
  - `App.jsx` — app shell
  - `cometchat/init.js` — SDK initialization helper
  - `components/CometChatDemo.jsx` — chat demo UI and logic
- `.env.example` — environment variable template
- `package.json` — dependencies and scripts
- `README.md` — base React/Vite template README
- `PROJECT_REPORT.md` — this detailed project report
