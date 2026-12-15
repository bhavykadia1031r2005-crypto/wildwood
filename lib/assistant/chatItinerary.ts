import {
  interests as interestOptions,
  tripLengths,
  type Budget,
  type Interest,
  type TravelGroup,
  type TravelStyle,
  type TripLength,
} from "@/data/itinerary";
import { areaName, generateItinerary } from "@/lib/itinerary";

/*
 * Trip plans in the chat, built by the same generator as the trip planner.
 * Reads what the visitor typed ("3 days with my kids, we love food"), and later
 * messages adjust the plan ("make it 2 days", "add the beach", "another one").
 */

/** Text with spaces at both ends, lower case, no punctuation, so " word" finds word starts. */
export const normalize = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

const has = (q: string, words: string[]) => words.some((w) => q.includes(` ${w}`));
const count = (q: string, words: string[]) => words.filter((w) => q.includes(` ${w}`)).length;

/** Words that ask for a plan, including common misspellings of "itinerary". */
const PLAN_WORDS = ["itin", "iten", "itn", "plan", "schedule", "trip", "vacation", "day by day", "what should we do", "what can we do", "things to do"];
// Trailing spaces mark whole words ("more " is not "morning", "less " is not "lesson").
const CHANGE_WORDS = ["make it", "change", "instead", "add ", "more ", "less ", "without", "remove", "skip", "another", "different", "shuffle", "new one", "other ", "again", "only"];
const SHUFFLE_WORDS = ["another", "different", "shuffle", "new one", "other option", "other plan", "again"];

const NUMBERS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, a: 1 };

/** Trip length in days from the text, if it mentions one. */
function daysIn(q: string): number | null {
  const m = q.match(/ (\d+|one|two|three|four|five|six|seven|a) (day|days|night|nights) /);
  if (m) {
    const n = NUMBERS[m[1]] ?? Number(m[1]);
    return Math.min(Math.max(m[2].startsWith("night") ? n + 1 : n, 1), 6);
  }
  if (has(q, ["weekend"])) return 2;
  if (has(q, ["a week", "one week", "1 week", "week long", "whole week", "long stay", "extended"])) return 6;
  if (has(q, ["day trip", "today", "tomorrow"])) return 1;
  return null;
}

const GROUP_WORDS: [TravelGroup, string[]][] = [
  ["family", ["kid", "child", "family", "families", "toddler", "son", "daughter", "baby", "little ones", "grandkid"]],
  ["couple", ["couple", "wife", "husband", "partner", "girlfriend", "boyfriend", "honeymoon", "anniversary", "two of us", "date night"]],
  ["friends", ["friend", "group", "guys", "girls", "buddies", "crew", "bachelor"]],
  ["solo", ["solo", "alone", "myself", "just me", "by myself"]],
];

const STYLE_WORDS: [TravelStyle, string[]][] = [
  ["romantic", ["romantic", "honeymoon", "anniversary", "date night"]],
  ["foodie", ["foodie", "food tour", "eat our way", "eating"]],
  ["adventure", ["adventure", "thrill", "exciting", "active", "adrenaline"]],
  ["relax", ["relax", "chill", "quiet", "slow", "calm", "peaceful", "rest "]],
  ["family", ["family fun", "kid friendly", "kids"]],
];

const INTEREST_WORDS: Record<Interest, string[]> = {
  beaches: ["beach", "sand", "swim", "surf", "ocean", "sea "],
  boardwalk: ["boardwalk", "tram", "neon"],
  amusement: ["ride", "pier", "coaster", "waterpark", "water park", "amusement", "arcade", "giant wheel"],
  dining: ["food", "eat", "dining", "dinner", "restaurant", "seafood", "pizza", "breakfast", "lunch", "drink"],
  shopping: ["shop", "souvenir", "store"],
  nature: ["nature", "lighthouse", "kayak", "paddle", "bird", "dolphin", "fishing", "bike", "wildlife", "sunset", "sunrise"],
  events: ["event", "festival", "shows", "live show", "comedy", "firework", "music", "concert", "parade", "nightlife"],
};

const DEFAULT_INTERESTS: Record<TravelStyle, Interest[]> = {
  family: ["beaches", "amusement", "boardwalk"],
  adventure: ["amusement", "nature", "beaches"],
  relax: ["beaches", "nature", "dining"],
  romantic: ["dining", "beaches", "nature"],
  foodie: ["dining", "boardwalk", "shopping"],
};
const STYLE_FOR_GROUP: Record<TravelGroup, TravelStyle> = { family: "family", couple: "romantic", friends: "adventure", solo: "relax" };
const GROUP_FOR_STYLE: Record<TravelStyle, TravelGroup> = { family: "family", romantic: "couple", adventure: "friends", relax: "couple", foodie: "friends" };
const GROUP_PHRASE: Record<TravelGroup, string> = { solo: "you", couple: "the two of you", family: "the whole family", friends: "you and your crew" };
const STYLE_PHRASE: Record<TravelStyle, string> = {
  family: "family getaway",
  adventure: "shore adventure",
  relax: "beach reset",
  romantic: "romantic escape",
  foodie: "foodie tour",
};

/** How strongly a message asks for a plan (0 = not at all). */
export function planScore(text: string) {
  const q = normalize(text);
  return count(q, PLAN_WORDS) + (daysIn(q) ? 1 : 0);
}

/** True when the message tweaks a plan from earlier in the chat. */
export function isPlanChange(text: string) {
  const q = normalize(text);
  return has(q, CHANGE_WORDS) || daysIn(q) !== null || GROUP_WORDS.some(([, w]) => has(q, w));
}

/** Builds a plan from the visitor's messages, oldest first; later messages win. */
export function itineraryAnswer(messages: string[]): string {
  let days: number | null = null;
  let group: TravelGroup | null = null;
  let style: TravelStyle | null = null;
  let budget: Budget | null = null;
  const picked = new Set<Interest>();
  let variant = 0;

  for (const text of messages) {
    const q = normalize(text);
    days = daysIn(q) ?? days;
    group = GROUP_WORDS.find(([, w]) => has(q, w))?.[0] ?? group;
    style = STYLE_WORDS.find(([, w]) => has(q, w))?.[0] ?? style;
    if (has(q, ["cheap", "budget", "free", "save money", "affordable"])) budget = 1;
    if (has(q, ["luxury", "splurge", "fancy", "treat ourselves", "treat myself"])) budget = 3;
    for (const [id, words] of Object.entries(INTEREST_WORDS) as [Interest, string[]][]) {
      const off = words.some((w) => new RegExp(` (no|without|less|skip|remove|not|dont want)( [a-z]+){0,2} ${w}`).test(q));
      if (off) picked.delete(id);
      else if (has(q, words)) picked.add(id);
    }
    if (has(q, SHUFFLE_WORDS)) variant++;
  }

  const n = days ?? 2;
  group ??= style ? GROUP_FOR_STYLE[style] : "family";
  style ??= STYLE_FOR_GROUP[group];
  const chosen = picked.size ? [...picked] : DEFAULT_INTERESTS[style];
  const length: TripLength = n === 1 ? "day" : n === 2 ? "weekend" : n <= 4 ? "few-days" : "extended";
  const plan = generateItinerary({ style, length, group, budget, interests: chosen }, variant);
  // The generator makes 1, 2, 4 or 6 days; keep the number asked for.
  const planDays = plan.days.slice(0, Math.min(n, tripLengths.find((t) => t.id === length)!.days));

  const labels = chosen.map((id) => interestOptions.find((i) => i.id === id)!.label.toLowerCase());
  const around = labels.length > 1 ? `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}` : labels[0];
  const lines = [`Here's a ${n === 1 ? "one-day" : `${n}-day`} ${STYLE_PHRASE[style]} for ${GROUP_PHRASE[group]}, built around ${around}:`];
  for (const day of planDays) {
    lines.push("", `Day ${day.day}: ${day.theme}`);
    for (const stop of day.stops) {
      const slot = stop.slot[0].toUpperCase() + stop.slot.slice(1);
      lines.push(`- ${slot}: ${stop.activity.title} (${areaName(stop.activity.area)})`);
    }
  }
  lines.push(
    "",
    `Want changes? Just say something like "make it ${n === 2 ? 3 : 2} days", "add more food" or "show me another plan". To copy or share a plan, use Plan Your Trip on the home page. Check hours and seasons before you go.`,
  );
  return lines.join("\n");
}
