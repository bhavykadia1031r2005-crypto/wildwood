/**
 * Ready-made questions shown as buttons in the chat. Each one has an answer in
 * lib/assistant/presets.ts (the trip plan comes from lib/assistant/chatItinerary.ts),
 * which the server sends without calling the AI, so these always work, even
 * before an Anthropic API key is added.
 */

export type PresetId =
  | "plan"
  | "upcoming"
  | "free"
  | "kids"
  | "sunset"
  | "rainy"
  | "summer"
  | "getting-here"
  | "parking"
  | "dogs"
  | "tram"
  | "lifeguards"
  | "stay"
  | "eat"
  | "rides"
  | "bikes"
  | "winter"
  | "contact";

export const presetQuestions: { id: PresetId; question: string }[] = [
  { id: "plan", question: "Plan a 3-day trip for my family" },
  { id: "upcoming", question: "What's on this week?" },
  { id: "free", question: "Are the beaches free?" },
  { id: "kids", question: "Best beach for little kids?" },
  { id: "sunset", question: "Where should I watch the sunset?" },
  { id: "rainy", question: "Plan a rainy-day afternoon" },
  { id: "getting-here", question: "How do I get to the Wildwoods?" },
  { id: "stay", question: "Where should we stay?" },
  { id: "eat", question: "Where should we eat?" },
  { id: "summer", question: "What's on in the summer?" },
  { id: "rides", question: "Tell me about the amusement piers" },
  { id: "tram", question: "How does the tram car work?" },
  { id: "parking", question: "Where can I park?" },
  { id: "dogs", question: "Can I bring my dog?" },
  { id: "lifeguards", question: "When are lifeguards on duty?" },
  { id: "bikes", question: "Can I ride a bike on the boardwalk?" },
  { id: "winter", question: "Is the island open in winter?" },
  { id: "contact", question: "How do I contact the visitor center?" },
];

/** Buttons shown before the first message. */
export const starterQuestions = presetQuestions.slice(0, 6);
