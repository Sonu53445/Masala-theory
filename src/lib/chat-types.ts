export type SupportAction =
  | "none"
  | "book_table"
  | "open_cart"
  | "human_support"
  | "directions";

export type SupportTopic =
  | "Order Help"
  | "Table Reservation"
  | "Allergies & Spice"
  | "Catering & Events"
  | "Feedback";

export interface CartSnapshotItem {
  name: string;
  portion?: string;
  quantity: number;
  unitPriceInr: number;
  extras: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestedDishIds?: string[];
  quickReplies?: string[];
  supportAction?: SupportAction;
  createdAt: string;
  isFallback?: boolean;
}

export interface SupportTicket {
  ticketId: string;
  topic: SupportTopic;
  name: string;
  contact: string;
  message: string;
  transcriptSummary?: string;
  createdAt: string;
  statusNote: string;
}
