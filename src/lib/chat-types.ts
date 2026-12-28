/** Shapes returned by the chat API (server: src/modules/chat). */

export type ChatUser = {
  _id: string;
  name: string;
  image?: string;
  businessName?: string;
};

export type ChatListingRef = {
  _id: string;
  title: string;
  price: number;
  images: string[];
  status: string;
};

/** One message from GET /api/chat/messages or a socket `message:new`. */
export type ChatMessage = {
  _id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  senderId: string;
  text: string;
  readAt: string | null;
  createdAt: string;
  sender?: ChatUser | string;
};

/** One row from GET /api/chat/conversations. */
export type ChatConversation = {
  listingId: string;
  buyerId: string;
  sellerId: string;
  lastText: string;
  lastAt: string | null;
  lastSenderId: string | null;
  unread: number;
  listing: ChatListingRef | null;
  otherParty: ChatUser | null;
  role: "buyer" | "seller";
};

/** Conversation descriptor from POST /api/chat/conversations. */
export type OpenedConversation = {
  listingId: string;
  buyerId: string;
  sellerId: string;
  role: "buyer" | "seller";
  listing: ChatListingRef;
  seller: ChatUser | null;
  buyer: ChatUser | null;
};
