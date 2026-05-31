/**
 * Global TypeScript Interfaces & types for our platform.
 * Follows a highly-modular structure.
 */

export type Role = 'ADMIN' | 'MOD' | 'MEMBER';

export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
  role: Role;
  reputation: number;
  joinedAt: string;
  bio?: string;
  badges: string[];
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: string;
  author: User;
  createdAt: string;
  score: number;
  tags: string[];
  commentsCount: number;
  upvotes: string[]; // List of userIds
  downvotes: string[]; // List of userIds
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null; // Null for top-level comments
  author: User;
  content: string;
  score: number;
  createdAt: string;
  upvotes: string[]; // List of userIds
  downvotes: string[]; // List of userIds
  replies: Comment[]; // Threaded / nested comments
}

export interface Channel {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
}

export interface DMRoom {
  id: string;
  participant: User;
  unreadCount?: number;
}

export interface MessageReaction {
  emoji: string;
  users: string[]; // userIds
}

export interface ChatMessage {
  id: string;
  roomId: string; // channel id or dm room id
  author: User;
  text: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
  fileUrl?: string;
  createdAt: string;
  reactions: MessageReaction[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'mention' | 'reply' | 'dm' | 'system' | 'upvote' | 'achievement';
  sender: User | null; // null for system notifications
  text: string;
  targetId: string; // id of post, channel, or message
  seen: boolean;
  createdAt: string;
}

export interface ModReport {
  id: string;
  type: 'post' | 'comment';
  targetId: string;
  contentSnippet: string;
  reason: string;
  reporter: User;
  status: 'PENDING' | 'APPROVED' | 'DISMISSED';
  createdAt: string;
}
