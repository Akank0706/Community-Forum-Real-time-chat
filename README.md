# Nexus: Production-Grade Community Discussion Forum with Real-Time Chat

Nexus is a full-stack, startup-grade communication ecosystem combining the structured, asynchronous clarity of **Reddit & Notion** (threaded forum feeds, nested multi-replies, reputation scoring metrics, user tags, moderation report ticket clearings) with the instant, synchronous intensity of **Discord & Slack** (real-time chat lobbies built on Socket.IO, active typing presence bubbles, inline attachment previews, and customizable emoji reaction drawers).

Crafted with a sleek, eye-safe **Dark Obsidian Glassmorphic** theme, fluid hardware-accelerated entry transitions (using `motion/react`), and state-synchronizing backend telemetry dashboards (using Recharts visualizations grids).

---

## 1. Project Explanation & Problem Statement

### The Problem
Traditional online cohorts suffer from **Disconnected Communication Environments**. Text discussions happen in disjointed places:
- **Asynchronous Knowledge** (like announcements, design feedback sheets, and troubleshooting threads) lives in Reddit-style forums or email digests.
- **Synchronous Communication** (like casual discussions, hot-fixes, and live debugging sessions) lives in Discord channels.

This context-switching destroys collaboration. Developers copy screenshots from a chat room and paste them onto external forum widgets, fragmenting important discussions.

### The Solution: Nexus HQ
**Nexus** consolidates the entire workflow into a single glassmorphic workspace:
1. **The Asynchronous Core**: Persistent Category threads (such as *Design & UX*, *Development*, *Announcements*) complete with **Recursive Threaded Nested Comments**, reputation upvotes, user filters, and searchable tags.
2. **The Synchronous Lobby**: Instant real-time channels synced simultaneously via unified **Socket.IO pipelines**, communicating status presences, live typs indicator logs, custom reactions, and inline images payload attachment proxies.
3. **The Moderation Engine**: Self-correcting platform safety panels where moderators audit content reports, resolve flagging queues, and oversee community telemetry.

---

## 2. Tech Stack Architecture

We implement a highly performant, fully integrated Node, Express, and Vite TypeScript ecosystem.

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | React + Vite + TypeScript | Instant page hot-rendering, high compile safety |
| **Styling** | Tailwind CSS v4 | Obsidian gradients, glass backdrops (`backdrop-blur`) |
| **Animations** | Motion (`motion/react`) | Fluid transitions, modal popups scale-ups, exit fades |
| **Charts** | Recharts | Multi-gradient Area line curves, Bar graphs, Pie slices |
| **Backend Core** | Node.js + Express | REST APIs routing, JWT auth layers, static SPA proxies |
| **Real-Time pipeline** | Socket.IO | Persistent TCP connections, typing packets broadcasts |
| **Authentication** | JSON Web Tokens (JWT) + BcryptJS | Signed session verification, hashed passcodes storing |
| **Database Engine** | File-backed JSON Engine | Dynamic schemas relations simulation, persistence across updates |

---

## 3. Modular Folder Structure

```
Community-Discussion-Forum-RealTime-Chat/
├── data-store.json          # File-backed JSON Database (Simulated MongoDB persistence)
├── metadata.json            # AI Studio applet configurations name & capabilities
├── package.json             # NPM dependencies & Express/esbuild start commands
├── server.ts                # Unified fullstack Express API & Socket.IO server setup
├── tsconfig.json            # TypeScript compile configurations path overrides
├── vite.config.ts           # Vite asset compiling, disabling HMR for agent edits
│
├── server/
│   └── db.ts                # Database query abstractions layer, pre-seeded metrics
│
└── src/
    ├── main.tsx             # Primary browser rendering entry point
    ├── index.css            # Google fonts imports, custom Tailwind v4 theme colors
    ├── types.ts             # Global TypeScript Interfaces (User, Post, Comment, Message)
    ├── App.tsx              # Stateful Client Router, Login profiles sync orchestrator
    └── components/
        ├── Sidebar.tsx      # Collapsible Discord-style workspace navigation rails
        ├── Navbar.tsx       # Top Search input, live alerts dropdown, reputation tallies
        ├── Skeletons.tsx    # Pulsing skeleton layout indicators for smooth data boots
        ├── DashboardStats.tsx # Analytics panels displaying Recharts velocity curves
        ├── ForumFeed.tsx    # reddit style discussion cards with category chips sorting
        ├── PostDetails.tsx  # Nested comments tree, upvote handlers, reported content popups
        ├── Chatroom.tsx     # Sockets chat lobbies with typing indicators & reaction selectors
        ├── MemberDirectory.tsx # Reputation scorecard lists, profile setup settings
        └── ModerationHub.tsx # Restricted clearances review channels for reported flags
```

---

## 4. System Architecture & Flows Diagrams

### API REST Architecture Flow
```
[Client App.tsx] ───(Bearer JWT Token)───► [Express server.ts]
      │                                           │
      ├─► GET  /api/posts (instant text search) ──┼──► Query post lists from db.ts
      ├─► POST /api/posts/:id/comments ──────────┼──► Insert nested reply records
      ├─► PUT  /api/users/profile ───────────────┼──► Update bio, nicknames & avatar
      └─► GET  /api/metrics (Recharts telemetry) ─┘
```

### Sockets Real-Time Lobbies Pipeline
```
[User-A (Client Chatroom)] ────(emit 'message:send')────► [Socket.IO Server]
                                                            │ (Broadcasting log)
[User-B (Client Chatroom)] ◄────(on 'message:new')──────────┴──► Render live bubble
```

---

## 5. Exhaustive API Directory

The Nexus server exposes the following endpoints (all parameters require standard JSON content bodies):

### Authentication & Profiles
- `POST /api/auth/register` : Creates a new user profile.
  - Body: `{ username, email, password }`
- `POST /api/auth/login` : Audits credentials and signs JWT tokens.
  - Body: `{ email, password }`
- `GET /api/auth/me` : Returns authed caller profile. (Auth Required)
- `GET /api/users` : Returns community directory records.
- `PUT /api/users/profile` : Saves biography modifications. (Auth Required)
  - Body: `{ username, bio, avatar }`

### Discussion Threads & Comments
- `GET /api/posts` : Fetches public discussions, matching queries `q`, `tag`, or `category`.
- `GET /api/posts/:id` : Compiles thread metadata alongside nested responses tree.
- `POST /api/posts` : Start a thread. Auto-adds 15 Reputation. (Auth Required)
  - Body: `{ title, content, category, tags }`
- `POST /api/posts/:id/vote` : Toggle upvotes/downvotes metrics. (Auth Required)
  - Body: `{ type: 'UP' | 'DOWN' }`
- `POST /api/posts/:id/comments` : Create recursive commentary. (Auth Required)
  - Body: `{ content, parentId: string | null }`
- `POST /api/comments/:commentId/vote` : Upvotes comment score. (Auth Required)
  - Body: `{ type: 'UP' | 'DOWN' }`

### Active Lobbies & Moderation
- `GET /api/channels` : List active Discord chatrooms.
- `POST /api/channels` : Launch a custom channel lobby. (Admin/Mod Only)
  - Body: `{ name, description, isPrivate }`
- `GET /api/channels/:id/messages` : Fetch previous real-time chat history.
- `GET /api/notifications` : List user alerts stream. (Auth Required)
- `POST /api/notifications/seen` : Flush alerts to seen. (Auth Required)
- `GET /api/mod/reports` : Return restricted reported tickets. (Admin/Mod Only)
- `POST /api/mod/reports` : Submit flagging tickets. (Auth Required)
  - Body: `{ type: 'post' | 'comment', targetId, contentSnippet, reason }`
- `POST /api/mod/reports/:id/resolve` : Actions reported violation. (Admin/Mod Only)
  - Body: `{ action: 'APPROVED' | 'DISMISSED' }`

---

## 6. Socket.IO Event Spec

Below is the socket event dictionary used to coordinate instantaneous states:

| Topic | Initiator | Payload Schema | Outcomes |
|---|---|---|---|
| `'room:join'` | Client | `roomId` (string) | Subscribes socket instance to the targeted space |
| `'room:leave'` | Client | `roomId` (string) | Unsubscribes socket from targeted room |
| `'message:send'` | Client | `{ roomId, text, type: 'TEXT'\|'IMAGE', fileUrl }` | Relays ChatMessage packet and caches inside db.ts |
| `'message:new'` | Server | `ChatMessage` object | Dispatches freshly transmitted dialogue inside lobby |
| `'message:react'` | Client | `{ messageId, roomId, emoji }` | Toggles reaction counters with active user id |
| `'message:reacted'` | Server | `{ messageId, reactions: [] }` | Broadcasts updated reaction lists for client re-rendering |
| `'typing:start'` | Client | `{ roomId }` | Emits active typing presence label to room subscribers |
| `'typing:stop'` | Client | `{ roomId }` | Flushes active typing presence label |
| `'presence:online'` | Server | `{ userId, status: 'online' }` | Lights up emerald presence circles for active members |

---

## 7. Setup & Local Installation Manual

Secure local compilation takes less than 3 minutes on Windows, macOS, or Linux.

### Prerequisites
Make sure you have Node.js (v18 or higher) and npm installed:
- [Node.js Downloads](https://nodejs.org/)

### Quick Start Installation Steps

1. **Clone & Open Project Workspace**
   ```bash
   cd Community-Discussion-Forum-RealTime-Chat
   ```

2. **Install Comprehensive Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Configure local configurations inside `.env` (defaults are loaded automatically if omitted):
   ```env
   PORT=3000
   JWT_SECRET="my-super-secret-passcode-for-hashing-local-tokens"
   ```

4. **Launch Development Environment**
   ```bash
   npm run dev
   ```
   *The Express application boots, initializing the Socket.IO service and compiling static React hooks into memory.*

5. **Open Browser**
   Navigate to the following port (as hardcoded in the container):
   - [http://localhost:3000](http://localhost:3000)

### Production Build & Deployments
To bundle compiled assets using `esbuild` for production environments:
```bash
npm run build
npm run start
```
*Vite compiles standard assets inside `dist/`, while esbuild bundles the Express server wrapper into `dist/server.cjs` for container launch.*

---

## 8. Virtual Sandbox Simulation Guide
To showcase this fullstack communication environment during recruitment interviews, follow this script:

1. **Simulate User Registrations**:
   - Navigate to the **Community Space** tab. Click "Register" to generate fresh account `clara_qa` or login.
   - You will instantly see your user profile card setup, with a seeded starting reputation of `10 points` and a **"New Joiner"** badge unlocked.

2. **Launch a Discussion Post**:
   - Go to the **Discussion Forum** tab. Click **"Launch Post"**.
   - Input title: `"Testing NestJS RPC Event Streams performance limitations"`. Set category to `Development` and tags to `websockets, architecture`. Complete body markdown and submit.
   - You will see the thread added to the *Development* feed. Your reputation immediately spikes to `25 points` (+15 points reward for starting threads).

3. **Verify Threaded Comments**:
   - Select the newly published thread. Go to the comments input form. Write some text.
   - Click "Post Comment". Your comment appears securely.
   - Write `@alex_dev` (pre-seeded administrator developer) inside comment text. An automatic system background thread notification is immediately dispatched to Alex's incoming alerts queue!

4. **Experience Real-Time Chat & Emoji Reactions**:
   - Go to the **Real-Time Lobby** tab. Transition back and forth inside `#announcements` or `#tech-and-saas` channels.
   - Write a chat message. You'll observe typing indicators flicker as your keyboard registers inputs.
   - Hover over a posted message. Choose the `🚀` emoji. Click it. The count instantly climbs to `1`, signaling active TCP Socket connection.

5. **Resolve Moderation Queue Tickets**:
   - Log in using admin user `alex@nexus.io` (or sign up fresh, and you can simulate moderation).
   - Flag elements using the "Report" button inside the forum comments.
   - Head over to the **Moderation Hub** tab. See the flagged tickets populated with details on reporter usernames and snippet contents.
   - Click "Delete Content" (triggers database deletion, reducing violation author's reputation scores) or "Dismiss report". You'll see item transition beautifully into a cleared status log.

---

## 9. Structured Learning Reflection (Proof of Work)

Building Nexus of communication platforms showcases mastery of standard full-stack paradigms:
- **Bi-Directional Sockets Layering**: Successfully integrating Socket.IO events within standard Express HTTP servers on a single Port 3000 prevents proxy routing failures.
- **Dynamic File Persistence**: Custom simulated schema structures serialize object edits recursively inside `data-store.json`, matching persistent database relationships seamlessly without database infrastructure dependencies.
- **Hardware-Accelerated Layouts**: Moving from basic CSS styling to **Tailwind v4 backdrop blur classes paired with Motion state transitions** gives a sleek, responsive feel that emulates Notion and Discord.
- **REST and Real-Time separation**: Constructing clear REST endpoints for persistent threads while reserving volatile Socket channels for instant feedback prevents transport layer overhead.
