# @verifinow-sdk/support-chat-widget

A drop-in React chat widget that lets VerifiNow users talk to the support team from any project. Messages are stored by the VerifiNow support system, and staff replies show up live.

![A user sends a message and the support team's reply arrives live](assets/demo.gif)

## Features

- **One Component**: Render `<SupportChatWidget user={...} />` and you are done. No provider and no setup call. Pass `apiUrl` to use your own support backend.
- **Live Replies**: Staff replies arrive instantly over a live stream, and missed messages are reloaded after a reconnect.
- **Persistent Conversations**: The chat belongs to the user's `userId`, so users can close the page and come back later to read the reply.
- **No Login Needed**: The widget identifies the user from the details you pass in. The first message creates their chat.
- **Always Visible**: Drawn in the browser's top layer, so full-screen screens of your app or of SDKs such as Incode cannot cover it.
- **Crash Safe**: An error inside the widget hides it or shows a warning in the panel. It never breaks your app.
- **Safe Styling**: Ships its own small, scoped stylesheet. It does not reset or restyle anything in your app.
- **Strongly Typed**: Built with TypeScript and ships its type definitions.
- **Modern Module Support**: ESM build for React 19, with React kept as a peer dependency so your app's copy is used.

---

## Installation

```bash
npm install @verifinow-sdk/support-chat-widget
```

Make sure you have `react` and `react-dom` 19 installed.

---

## Quick Start

Import the stylesheet once and render the widget with the current user:

```tsx
import '@verifinow-sdk/support-chat-widget/style.css';
import { SupportChatWidget } from '@verifinow-sdk/support-chat-widget';

function App() {
  return (
    <>
      <MyApp />
      <SupportChatWidget
        user={{
          userId: 'b3f1c2d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
          name: 'Jane Doe',
          email: 'jane@example.com',
        }}
      />
    </>
  );
}
```

The widget places itself in the bottom-right corner of the page, so it does not matter where in your tree you render it.

---

## Comprehensive Usage Guide

### 1. The Help Button

When the widget is closed it only shows a small **Need help?** button. Clicking it opens the chat panel, and the close button in the header collapses it again.

![The Need help? button](assets/launcher.png)

```tsx
<SupportChatWidget user={user} />
```

### 2. Passing the User

The widget has no login. It trusts the `user` you pass in, so take these details from a source you have already verified, such as your own backend.

- `userId` **must be a UUID**. It is the key of the user's chat: the same `userId` always opens the same conversation.
- `name` and `email` are shown to the support team. The greeting uses the first word of `name`.
- `baseUrl` is optional. Pass the url of your app so the support team can see where the user came from.

When the user has no messages yet, the panel greets them by name:

![Empty chat greeting the user](assets/welcome.png)

```tsx
<SupportChatWidget
  user={{
    userId: account.id,
    name: account.fullName,
    email: account.email,
    baseUrl: window.location.origin,
  }}
/>
```

### 3. Conversations and Live Replies

When the panel opens, the widget loads the user's messages and subscribes to their live channel. Staff replies appear immediately, labelled with the staff member's name and a **Support** badge.

- **Enter** sends the message, **Shift + Enter** adds a new line.
- The first message creates the chat, so the user details are sent along with every message.
- If the live stream drops, the widget reloads the messages once it reconnects, so nothing is missed.

![A conversation between a user and the support team](assets/conversation.png)

### 4. Showing the Widget Only When the User Is Known

The widget needs a user, so render it only once you have one. This is how `verifinow-v2-idv-web` does it: the user comes from the verification link response and is kept in the store.

```tsx
import { SupportChatWidget } from '@verifinow-sdk/support-chat-widget';
import { useAppSelector } from './store/hooks';

const App = () => {
  // Set from the get-link response, so support only shows once the link is verified.
  const supportUser = useAppSelector(state => state.idv.supportUser);

  return (
    <>
      <IDVFlow />
      {supportUser && <SupportChatWidget user={supportUser} />}
    </>
  );
};
```

### 5. Staying Above Other Screens

By default the widget is drawn in the browser's [top layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer), which sits above every `z-index` on the page. Full-screen screens such as the Incode consent and camera screens use huge `z-index` values, so a widget in the page would end up hidden behind them. In the top layer it stays visible, and your app does not need any wrapper for it.

Browsers without the Popover API (Safari before 17, Chrome before 114) fall back to the highest possible `z-index`.

Only things that enter the top layer after the widget, such as a modal `<dialog>` or an element in real fullscreen, are drawn above it.

To keep the widget in the page instead, so your own overlays can cover it, pass `layer="page"`. It then uses `z-index: 50`:

```tsx
<SupportChatWidget user={user} layer="page" />
```

### 6. When Support Cannot Be Reached

If the messages cannot be loaded (the support system is down, the network is offline, or the `userId` is not a valid UUID), the panel shows a friendly warning instead of the conversation. Closing and reopening the panel tries again.

If a message fails to send, the text stays in the box and a short error is shown above it, so the user can simply press send again.

If the widget itself fails, it never takes your app down with it: an error in the open panel shows the same warning, and closing and reopening the panel tries again. Any other error hides the widget. Both are logged to the console with a `[support-chat-widget]` prefix.

![Warning shown when support cannot be reached](assets/error.png)

### 7. Which Support System the Widget Talks To

Pass the url of the support backend with the `apiUrl` prop. It is used for the messages and for the live stream:

```tsx
<SupportChatWidget user={user} apiUrl="https://support-backend.example.com" />
```

Take it from your own app's config, for example `apiUrl={import.meta.env.VITE_SUPPORT_API_URL}`, so each environment of your app can point to its own support system. A trailing slash is fine.

When `apiUrl` is left out, the widget talks to the VerifiNow support system (`https://support-backend.verifinow.io`). The support backend must allow your app's origin in its CORS settings.

For the demo page, set `VITE_SUPPORT_API_URL` in the widget's `.env` to change that default, or add `?apiUrl=<url>` to the page url:

```
VITE_SUPPORT_API_URL=http://localhost:3333
```

`npm run build` reads `.env` too, so remove it before building a package by hand. Releases are built by CI, which has no env file and so default to the production url. Only put public urls in `VITE_` variables, never secrets.

---

## API Reference

### Component Props (`SupportChatWidgetProps`)

| Prop | Type | Required | Description |
|---|---|---|---|
| `user` | `SupportChatUser` | Yes | The person chatting with support. |
| `apiUrl` | `string` | No | Url of the support backend. Defaults to `https://support-backend.verifinow.io`. |
| `layer` | `'top' \| 'page'` | No | `top` (default) draws the widget above everything in the browser's top layer. `page` draws it in the page with `z-index: 50`. |

### `SupportChatUser`

| Field | Type | Required | Description |
|---|---|---|---|
| `userId` | `string` | Yes | UUID of the user. Identifies their chat. |
| `name` | `string` | Yes | Shown to the support team, 1 to 255 characters. |
| `email` | `string` | Yes | Shown to the support team. Must be a valid email. |
| `baseUrl` | `string` | No | Url of the app the user came from. |

### Messages

Messages are 1 to 2000 characters and may not contain HTML.

### Support System Endpoints

The widget only uses these public routes of the support system:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/widget/chats/:userId/messages` | Load the user's messages. |
| `POST` | `/api/widget/chats/:userId/messages` | Send a message. Creates the chat on the first message. |
| live stream | `/__transmit/*`, channel `chats/user/:userId` | Receive staff replies as they are sent. |

### Types

**`SupportChatUser`**
```ts
type SupportChatUser = {
  userId: string;
  name: string;
  email: string;
  baseUrl?: string;
};
```

**`SupportMessage`**
```ts
type SupportMessage = {
  id: number;
  from: 'user' | 'staff';
  senderName: string;
  text: string;
  createdAt: string;
};
```

---

## Styling

The widget's styles are in a separate file, so import it once in your app:
```ts
import '@verifinow-sdk/support-chat-widget/style.css';
```

The stylesheet does **not** include a global CSS reset. Everything the widget needs is scoped to its root element, which has the `.verifinow-support` class, so your app's headings, buttons and spacing stay exactly as they are.

To adjust the widget, target that class in your own CSS. For example, to move it above a bottom navigation bar:
```css
.verifinow-support {
  bottom: 5rem !important;
}
```

---

## Development

```bash
npm install
```

```bash
npm run dev
```
Opens a demo page with the widget, talking to the support system set in `.env` (see [Which Support System the Widget Talks To](#7-which-support-system-the-widget-talks-to)). The demo uses a sample user (`Jane Doe`). To chat as someone else, add them to the page url:

```
http://localhost:5173/?userId=<uuid>&name=<name>&email=<email>&apiUrl=<url>
```

The demo page (`index.html`, `src/main.tsx`, `src/App.tsx`) is not part of the package.

```bash
npm run build
```
Builds the package into `dist/`: `index.js`, `style.css` and the type definitions.

To try local changes in another project before pushing, install the folder:
```bash
npm install ../path/to/verifinow-support-chat-widget
```
Add `install-links=true` to that project's `.npmrc` so the package is copied instead of symlinked, otherwise the widget picks up a second copy of React. Run `npm install` there again after every rebuild of the widget.

## License
UNLICENSED. Internal VerifiNow package.
