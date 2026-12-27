/** Shapes + helpers for the Bechedaw Assistant chat widget (Challenge 1). */

/** Compact public card returned with an assistant reply. */
export interface AssistantListing {
  _id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  images: string[];
  status: string;
  isFeatured: boolean;
  categoryName: string;
}

/** Response body of POST /api/ai/chat. */
export interface AssistantReply {
  success: boolean;
  reply: string;
  listings: AssistantListing[];
}

/** History entry sent to the backend (Gemini roles are mapped server-side). */
export interface AssistantApiMessage {
  role: "user" | "assistant";
  content: string;
}

/** A message shown in the widget; assistant messages may carry listings. */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: AssistantListing[];
}

export const ASSISTANT_NAME = "Bechedaw Assistant";
export const WELCOME_ID = "welcome";
export const MAX_MESSAGE_LENGTH = 1000;

/** Local-only greeting; it is never sent to the API as conversation history. */
export const WELCOME_MESSAGE: ChatMessage = {
  id: WELCOME_ID,
  role: "assistant",
  content:
    'Hi! I\'m Bechedaw Assistant. Tell me what you\'re looking for and your budget — for example, "a laptop under 70,000 taka" — or ask me how buying, selling, payments or reviews work.',
  listings: [],
};

export const SUGGESTED_PROMPTS = [
  "I need a laptop under 70,000 taka",
  "Show me books under 1,000 taka",
  "How does payment work?",
  "How do I become a seller?",
] as const;

/** Window event so other UI (the home hero) can open the floating widget. */
export const OPEN_ASSISTANT_EVENT = "bechedaw:open-assistant";

/** Recent history for POST /api/ai/chat, without the local welcome message. */
export function toApiMessages(messages: ChatMessage[]): AssistantApiMessage[] {
  return messages
    .filter((message) => message.id !== WELCOME_ID)
    .slice(-10)
    .map(({ role, content }) => ({ role, content }));
}
