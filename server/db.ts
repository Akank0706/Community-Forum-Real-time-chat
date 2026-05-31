import fs from 'fs';
import path from 'path';
import { User, ForumPost, Comment, Channel, ChatMessage, Notification, ModReport } from '../src/types';

const DB_PATH = path.join(process.cwd(), 'data-store.json');

interface DatabaseSchema {
  users: User[];
  posts: ForumPost[];
  comments: Comment[];
  channels: Channel[];
  messages: ChatMessage[];
  notifications: Notification[];
  reports: ModReport[];
}

// Initial robust seed data
const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', // Sophie
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', // Alex
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', // Marcus
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', // Clara
];

const SEED_USERS: User[] = [
  {
    id: 'u-1',
    username: 'alex_dev',
    email: 'alex@nexus.io',
    avatar: DEFAULT_AVATARS[1],
    role: 'ADMIN',
    reputation: 1540,
    joinedAt: '2026-01-15T08:30:00Z',
    bio: 'Fullstack Engineer & Startup Founder. building next-gen collaboration workspaces.',
    badges: ['Founder', 'Core Dev', 'Mod', 'Top Contributor']
  },
  {
    id: 'u-2',
    username: 'sophie_design',
    email: 'sophie@nexus.io',
    avatar: DEFAULT_AVATARS[0],
    role: 'MOD',
    reputation: 980,
    joinedAt: '2026-02-10T11:15:00Z',
    bio: 'UI/UX Lead. Passionate about glassmorphism, typography, and clean layouts.',
    badges: ['Mod', 'Pixel Perfect', 'Pro Designer']
  },
  {
    id: 'u-3',
    username: 'marcus_tech',
    email: 'marcus@nexus.io',
    avatar: DEFAULT_AVATARS[2],
    role: 'MEMBER',
    reputation: 432,
    joinedAt: '2026-03-01T14:22:00Z',
    bio: 'Tech enthusiast, blogger, and early adopter. Love discussing system architecture.',
    badges: ['Active Writer', 'Beta tester']
  },
  {
    id: 'u-4',
    username: 'clara_qa',
    email: 'clara@nexus.io',
    avatar: DEFAULT_AVATARS[3],
    role: 'MEMBER',
    reputation: 125,
    joinedAt: '2026-04-18T09:45:00Z',
    bio: 'Software QA Engineer. Obsessed with edge cases, security, and responsive UI details.',
    badges: ['Bug Hunter']
  },
  {
    id: 'u-5',
    username: 'nexus_ai',
    email: 'ai@nexus.io',
    avatar: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=150&auto=format&fit=crop&q=80',
    role: 'ADMIN',
    reputation: 9999,
    joinedAt: '2026-05-31T00:00:00Z',
    bio: 'Nexus official AI copilot. Ask me about Tech and SaaS trending topics in the chat!',
    badges: ['Nexus AI', 'SaaS Guru', 'Always Online']
  }
];

const SEED_CHANNELS: Channel[] = [
  {
    id: 'c-1',
    name: 'announcements',
    description: 'Official news, updates, and community alerts directly from founders.',
    isPrivate: false
  },
  {
    id: 'c-2',
    name: 'general-chat',
    description: 'The main hallway. Grab a coffee, meet members, talk about anything!',
    isPrivate: false
  },
  {
    id: 'c-3',
    name: 'tech-and-saas',
    description: 'Discuss architecture, tech trends, product design, and microservices.',
    isPrivate: false
  },
  {
    id: 'c-4',
    name: 'design-critique',
    description: 'Post screenshots of your interface mockups. Receive candid peer feedback.',
    isPrivate: false
  }
];

const SEED_POSTS: ForumPost[] = [
  {
    id: 'p-1',
    title: 'Designing the Perfect Soft-Glassmorphism UI Dashboard in 2026',
    content: `Glassmorphism has matured beyond simple transparency. Today, it’s all about high-contrast layered depth, subtle border backdrops, and active neon glowing backdrops.

### Crucial Steps to Achieve the Look:
1. **Double Bordering**: Use an outer border with \`rgba(255,255,255,0.08)\` and an inner fine glow to create a dimensional bezel.
2. **Backdrop Blur Range**: Keep your blur intense but light: \`backdrop-blur-[12px]\` to \`rgba(15, 23, 42, 0.45)\`.
3. **Contrast Layering**: Always pair glass panels with a dark obsidian slate backdrop (\`#0d0e12\`) and ambient light circles in the background.

What are your thoughts on using dynamic canvas shadows for web apps? Does it affect performance substantially on lower-end devices?`,
    category: 'Design & UX',
    author: SEED_USERS[1], // sophie_design
    createdAt: '2026-05-28T10:14:00Z',
    score: 64,
    tags: ['design', 'glassmorphism', 'tailwind', 'saas'],
    commentsCount: 3,
    upvotes: ['u-1', 'u-2', 'u-3', 'u-4'],
    downvotes: []
  },
  {
    id: 'p-2',
    title: 'Is Socket.IO or Server-Sent Events (SSE) better for standard web feeds?',
    content: `We are scaling our new chat application and currently weighing alternatives for real-time delivery.

- **Socket.IO**: Bi-directional, fallback polling, handles disconnections wonderfully, but incurs extra transport layer overhead.
- **Server-Sent Events (SSE)**: Simpler HTTP pipeline, text-only, browser native auto-reconnection, but unidirectional (unsuited for dense bi-directional chat inputs).

Since we want to support both a threaded forum (upvotes, badges, new comments) AND a Discord-style realtime channel lobby in a unified dashboard:
Is SSE sufficient for forum updates while reserving Socket.IO for the dense channels lobby, or should we use Socket.IO universally to standardise the client sockets wrapper?`,
    category: 'Development',
    author: SEED_USERS[0], // alex_dev
    createdAt: '2026-05-29T15:42:00Z',
    score: 41,
    tags: ['websockets', 'node', 'architecture', 'scalability'],
    commentsCount: 2,
    upvotes: ['u-1', 'u-3', 'u-4'],
    downvotes: []
  },
  {
    id: 'p-3',
    title: 'Announcing Nexus Forum 1.0 — Global Launch & Community Kickoff! 🚀',
    content: `It is finally here! We have engineered the Nexus platform to combines beautiful Reddit-style threaded discussions with the immediacy of Slack/Discord chat rooms and the neatness of Notion.

### Key features you can play with:
* **The Reputation Engine**: Gain reputation score as users vote up your forum comments or posts.
* **Modern Threaded Replies**: Hover over replies, mention active developers with \`@username\`, and fold reply cards.
* **Global Search Box**: Full-text searching instantly crawls posts, comments, tags, and member profiles.
* **Responsive Command**: Slide open the responsive sidebar and access all community wings in a breeze.

Please tell us what features you want us to add next! Our roadmap is completely run by your votes and desires. Let's make it awesome.`,
    category: 'Announcements',
    author: SEED_USERS[0], // alex_dev
    createdAt: '2026-05-30T09:00:00Z',
    score: 112,
    tags: ['announcement', 'launch', 'notion', 'community'],
    commentsCount: 2,
    upvotes: ['u-1', 'u-2', 'u-3', 'u-4'],
    downvotes: []
  }
];

const SEED_COMMENTS: Comment[] = [
  // Post 1 comments (Design)
  {
    id: 'c-101',
    postId: 'p-1',
    parentId: null,
    author: SEED_USERS[2], // marcus_tech
    content: 'Wow, this looks stunning! On mobile, the double border overlay has some clipping if we use standard webview, but on modern Safari it renders like standard iOS blur views. I absolute love your visual composition!',
    score: 12,
    createdAt: '2026-05-28T11:20:00Z',
    upvotes: ['u-2', 'u-4'],
    downvotes: [],
    replies: []
  },
  {
    id: 'c-102',
    postId: 'p-1',
    parentId: 'c-101',
    author: SEED_USERS[1], // sophie_design
    content: 'Thank you @marcus_tech! Yes, a great workaround for webview clipping is setting `transform: translate3d(0, 0, 0)` on the glass parent. This forces GPU rasterization and ensures smooth blurs everywhere.',
    score: 8,
    createdAt: '2026-05-28T12:05:00Z',
    upvotes: ['u-3'],
    downvotes: [],
    replies: []
  },
  {
    id: 'c-103',
    postId: 'p-1',
    parentId: null,
    author: SEED_USERS[3], // clara_qa
    content: 'Verified this on 8 testing devices. Performance is excellent! On 60fps displays, scrolling achieves a clean frame-time of ~4ms. One edge case: in high-contrast assistive accessibility modes, we should double check that elements remain legible even without background images.',
    score: 15,
    createdAt: '2026-05-28T14:40:00Z',
    upvotes: ['u-1', 'u-2'],
    downvotes: [],
    replies: []
  },

  // Post 2 comments (Dev)
  {
    id: 'c-201',
    postId: 'p-2',
    parentId: null,
    author: SEED_USERS[2], // marcus_tech
    content: 'I would vote for standardizing universally on Socket.IO. Managing two different transport protocols (SSE and Websockets) means having double-barrel auth handles, independent reconnect hooks, and double the server state complexity. Keeping it simple via a singular real-time server saves so much headache.',
    score: 18,
    createdAt: '2026-05-29T16:10:00Z',
    upvotes: ['u-1', 'u-4'],
    downvotes: [],
    replies: []
  },
  {
    id: 'c-202',
    postId: 'p-2',
    parentId: 'c-201',
    author: SEED_USERS[0], // alex_dev
    content: 'Agreed! That is a very solid software design philosophy. We decided to wrap all message events into specific namespaces to keep them isolated without spawning separate servers.',
    score: 9,
    createdAt: '2026-05-29T17:00:00Z',
    upvotes: ['u-3'],
    downvotes: [],
    replies: []
  },

  // Post 3 comments (Launch)
  {
    id: 'c-301',
    postId: 'p-3',
    parentId: null,
    author: SEED_USERS[3], // clara_qa
    content: 'This platform is exceptionally fast! Glad to be here early. Real-time mentions actually update with soft badges and a slick desktop sound. Outstanding release!',
    score: 24,
    createdAt: '2026-05-30T09:12:00Z',
    upvotes: ['u-1', 'u-2', 'u-3'],
    downvotes: [],
    replies: []
  },
  {
    id: 'c-302',
    postId: 'p-3',
    parentId: 'c-301',
    author: SEED_USERS[2], // marcus_tech
    content: 'Totally! The dashboard charts and community roadmap look very professional; is there a light mode or is this strictly noir? (Not that I am complaining, the slate noir looks magnificent)',
    score: 6,
    createdAt: '2026-05-30T10:05:00Z',
    upvotes: ['u-4'],
    downvotes: [],
    replies: []
  }
];

const SEED_MESSAGES: ChatMessage[] = [
  {
    id: 'm-1',
    roomId: 'c-1',
    author: SEED_USERS[0], // alex_dev
    text: 'Hey everyone! Welcome to the `#announcements` feed. This is where we will publish major platform features and alerts.',
    type: 'TEXT',
    createdAt: '2026-05-30T09:05:00Z',
    reactions: [{ emoji: '🚀', users: ['u-1', 'u-2', 'u-3', 'u-4'] }]
  },
  {
    id: 'm-2',
    roomId: 'c-2',
    author: SEED_USERS[2], // marcus_tech
    text: 'Hello guys! Marcus here. Testing out this beautiful Slack-like realtime interface. Anyone else online right now?',
    type: 'TEXT',
    createdAt: '2026-05-31T05:00:00Z',
    reactions: [{ emoji: '👋', users: ['u-4'] }]
  },
  {
    id: 'm-3',
    roomId: 'c-2',
    author: SEED_USERS[3], // clara_qa
    text: 'Hey Marcus! Testing out the message reactions and chat pipeline. The flow feels incredibly responsive.',
    type: 'TEXT',
    createdAt: '2026-05-31T05:15:00Z',
    reactions: [{ emoji: '🔥', users: ['u-3'] }]
  },
  {
    id: 'm-4',
    roomId: 'c-2',
    author: SEED_USERS[1], // sophie_design
    text: 'Working on a new set of badge designs! Check this mockup out.',
    type: 'TEXT',
    createdAt: '2026-05-31T06:00:00Z',
    reactions: []
  },
  {
    id: 'm-5',
    roomId: 'c-2',
    author: SEED_USERS[1], // sophie_design
    text: 'Abstract community identity concepts',
    type: 'IMAGE',
    fileUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=500&auto=format&fit=crop&q=80',
    createdAt: '2026-05-31T06:01:00Z',
    reactions: [{ emoji: '⭐', users: ['u-1', 'u-3'] }]
  }
];

const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-1',
    userId: 'u-1', // alex_dev
    type: 'reply',
    sender: SEED_USERS[2], // marcus_tech
    text: 'replied to your discussion about Socket.IO vs SSE',
    targetId: 'p-2',
    seen: false,
    createdAt: '2026-05-30T16:10:00Z',
  },
  {
    id: 'n-2',
    userId: 'u-2', // sophie_design
    type: 'mention',
    sender: SEED_USERS[2], // marcus_tech
    text: 'mentioned you in a comment on Glassmorphism UI',
    targetId: 'p-1',
    seen: false,
    createdAt: '2026-05-28T11:21:00Z',
  },
  {
    id: 'n-3',
    userId: 'u-1', // alex_dev
    type: 'achievement',
    sender: null,
    text: 'Unlocked Milestone Badge: "Pioneer Launch Builder" — First 100 members joined.',
    targetId: 'u-1',
    seen: true,
    createdAt: '2026-05-30T09:30:00Z',
  }
];

const SEED_REPORTS: ModReport[] = [
  {
    id: 'r-1',
    type: 'comment',
    targetId: 'c-102',
    contentSnippet: 'Thank you @marcus_tech! Yes, a great workaround for webview clipping...',
    reason: 'Spam trigger: potential advertising (false positive test report)',
    reporter: SEED_USERS[3], // clara_qa
    status: 'PENDING',
    createdAt: '2026-05-31T02:00:00Z'
  }
];

class FileDatabase {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      users: [],
      posts: [],
      comments: [],
      channels: [],
      messages: [],
      notifications: [],
      reports: []
    };
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(path.dirname(DB_PATH))) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      }

      if (fs.existsSync(DB_PATH)) {
        const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(fileContent);
        // Ensure any new/missing fields are arrays
        this.data.users = this.data.users || SEED_USERS;
        this.data.posts = this.data.posts || SEED_POSTS;
        this.data.comments = this.data.comments || SEED_COMMENTS;
        this.data.channels = this.data.channels || SEED_CHANNELS;
        this.data.messages = this.data.messages || SEED_MESSAGES;
        this.data.notifications = this.data.notifications || SEED_NOTIFICATIONS;
        this.data.reports = this.data.reports || SEED_REPORTS;
      } else {
        this.data = {
          users: SEED_USERS,
          posts: SEED_POSTS,
          comments: SEED_COMMENTS,
          channels: SEED_CHANNELS,
          messages: SEED_MESSAGES,
          notifications: SEED_NOTIFICATIONS,
          reports: SEED_REPORTS
        };
        this.save();
      }
    } catch (e) {
      console.error('FileDatabase initialization failed. Using memory fallback.', e);
      this.data = {
        users: SEED_USERS,
        posts: SEED_POSTS,
        comments: SEED_COMMENTS,
        channels: SEED_CHANNELS,
        messages: SEED_MESSAGES,
        notifications: SEED_NOTIFICATIONS,
        reports: SEED_REPORTS
      };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  // Users Auth / Profiles
  getUsers() { return this.data.users; }
  getUserById(id: string) { return this.data.users.find(u => u.id === id); }
  getUserByEmail(email: string) { return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  getUserByUsername(username: string) { return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase()); }
  createUser(user: User) {
    this.data.users.push(user);
    this.save();
    return user;
  }
  updateUserReputation(id: string, diff: number) {
    const u = this.getUserById(id);
    if (u) {
      u.reputation = Math.max(0, u.reputation + diff);
      // Award premium badges based on reputation thresholds
      if (u.reputation >= 1000 && !u.badges.includes('Elite Member')) {
        u.badges.push('Elite Member');
      } else if (u.reputation >= 500 && !u.badges.includes('Savant Contributor')) {
        u.badges.push('Savant Contributor');
      }
      this.save();
    }
    return u;
  }
  updateUserProfile(id: string, bio: string, avatar: string, username: string) {
    const u = this.getUserById(id);
    if (u) {
      u.bio = bio;
      u.avatar = avatar;
      u.username = username;
      this.save();
    }
    return u;
  }

  // Forum Posts
  getPosts() { return this.data.posts; }
  getPostById(id: string) { return this.data.posts.find(p => p.id === id); }
  createPost(post: ForumPost) {
    this.data.posts.unshift(post);
    this.save();
    return post;
  }
  votePost(postId: string, userId: string, type: 'UP' | 'DOWN') {
    const p = this.getPostById(postId);
    if (!p) return null;

    const upIdx = p.upvotes.indexOf(userId);
    const downIdx = p.downvotes.indexOf(userId);

    if (type === 'UP') {
      if (upIdx > -1) {
        p.upvotes.splice(upIdx, 1); // remove upvote
      } else {
        p.upvotes.push(userId);
        if (downIdx > -1) p.downvotes.splice(downIdx, 1); // remove downvote if exists
      }
    } else {
      if (downIdx > -1) {
        p.downvotes.splice(downIdx, 1); // remove downvote
      } else {
        p.downvotes.push(userId);
        if (upIdx > -1) p.upvotes.splice(upIdx, 1); // remove upvote if exists
      }
    }

    p.score = p.upvotes.length - p.downvotes.length;
    this.save();

    // Adjust author reputation
    const diff = type === 'UP' ? (upIdx > -1 ? -10 : 10) : (downIdx > -1 ? 5 : -5);
    this.updateUserReputation(p.author.id, diff);

    return p;
  }
  deletePost(postId: string) {
    this.data.posts = this.data.posts.filter(p => p.id !== postId);
    this.data.comments = this.data.comments.filter(c => c.postId !== postId);
    this.save();
  }

  // Comments
  getCommentsForPost(postId: string) {
    const flatComments = this.data.comments.filter(c => c.postId === postId);
    
    // Nest the responses properly
    const commentMap = new Map<string, Comment>();
    const roots: Comment[] = [];

    flatComments.forEach(c => {
      // Setup copies with empty replies list first
      commentMap.set(c.id, { ...c, replies: [] });
    });

    commentMap.forEach(copied => {
      if (copied.parentId) {
        const parent = commentMap.get(copied.parentId);
        if (parent) {
          parent.replies.push(copied);
        } else {
          // If parent not found, fall back as root comment
          roots.push(copied);
        }
      } else {
        roots.push(copied);
      }
    });

    // Sort by chronological creation
    const sortTimeline = (list: Comment[]) => {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      list.forEach(item => sortTimeline(item.replies));
    };

    sortTimeline(roots);
    return roots;
  }
  createComment(comment: Comment) {
    this.data.comments.push(comment);
    
    // Increment commentsCount of parent post
    const p = this.getPostById(comment.postId);
    if (p) {
      p.commentsCount += 1;
    }

    this.save();
    return comment;
  }
  voteComment(commentId: string, userId: string, type: 'UP' | 'DOWN') {
    const c = this.data.comments.find(item => item.id === commentId);
    if (!c) return null;

    const upIdx = c.upvotes.indexOf(userId);
    const downIdx = c.downvotes.indexOf(userId);

    if (type === 'UP') {
      if (upIdx > -1) {
        c.upvotes.splice(upIdx, 1);
      } else {
        c.upvotes.push(userId);
        if (downIdx > -1) c.downvotes.splice(downIdx, 1);
      }
    } else {
      if (downIdx > -1) {
        c.downvotes.splice(downIdx, 1);
      } else {
        c.downvotes.push(userId);
        if (upIdx > -1) c.upvotes.splice(upIdx, 1);
      }
    }

    c.score = c.upvotes.length - c.downvotes.length;
    this.save();

    // Adjust comment author reputation
    const diff = type === 'UP' ? (upIdx > -1 ? -5 : 5) : (downIdx > -1 ? 2 : -2);
    this.updateUserReputation(c.author.id, diff);

    return c;
  }

  // Channels & Chat Messages
  getChannels() { return this.data.channels; }
  createChannel(channel: Channel) {
    this.data.channels.push(channel);
    this.save();
    return channel;
  }
  getMessages(roomId: string) {
    return this.data.messages.filter(m => m.roomId === roomId);
  }
  addMessage(message: ChatMessage) {
    this.data.messages.push(message);
    // Keep max 200 history per room to save disk limits
    const roomMsgs = this.data.messages.filter(m => m.roomId === message.roomId);
    if (roomMsgs.length > 200) {
      const excessCount = roomMsgs.length - 200;
      let removed = 0;
      this.data.messages = this.data.messages.filter(m => {
        if (m.roomId === message.roomId && removed < excessCount) {
          removed++;
          return false;
        }
        return true;
      });
    }
    this.save();
    return message;
  }
  addReaction(msgId: string, userId: string, emoji: string) {
    const m = this.data.messages.find(item => item.id === msgId);
    if (!m) return null;

    let rx = m.reactions.find(r => r.emoji === emoji);
    if (rx) {
      const uIdx = rx.users.indexOf(userId);
      if (uIdx > -1) {
        rx.users.splice(uIdx, 1); // toggle reaction off
      } else {
        rx.users.push(userId);
      }
    } else {
      rx = { emoji, users: [userId] };
      m.reactions.push(rx);
    }
    // Filter out reaction blocks with 0 users
    m.reactions = m.reactions.filter(r => r.users.length > 0);
    this.save();
    return m;
  }

  // Live Notifications
  getNotifications(userId: string) {
    return this.data.notifications.filter(n => n.userId === userId).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  createNotification(notif: Notification) {
    this.data.notifications.unshift(notif);
    this.save();
    return notif;
  }
  markNotificationsSeen(userId: string) {
    this.data.notifications.forEach(n => {
      if (n.userId === userId) n.seen = true;
    });
    this.save();
  }

  // Moderation Reports
  getReports() { return this.data.reports; }
  createReport(report: ModReport) {
    this.data.reports.unshift(report);
    this.save();
    return report;
  }
  updateReportStatus(reportId: string, status: 'APPROVED' | 'DISMISSED') {
    const r = this.data.reports.find(item => item.id === reportId);
    if (r) {
      r.status = status;
      this.save();
    }
    return r;
  }
}

export const db = new FileDatabase();
export { SEED_USERS };
