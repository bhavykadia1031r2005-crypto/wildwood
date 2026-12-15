import { conventionCenterContact, visitorLine } from "@/data/contact";
import { calendarEvents } from "@/data/eventsCalendar";
import { beachInfo, bikeInfo, parkingMeters, parkwayExits, transport } from "@/data/visitorInfo";
import { isPlanChange, itineraryAnswer, normalize, planScore } from "./chatItinerary";
import { presetQuestions, type PresetId } from "./presetQuestions";

/*
 * Ready-made answers for the chat (server only). Used for the question buttons,
 * and for typed questions when the AI isn't connected or is unavailable. Facts
 * come from the same data the pages show. Plain text, no em dashes, like the
 * AI guide's replies.
 */

type ExtraId = "hello" | "thanks";
type FixedId = Exclude<PresetId, "plan"> | ExtraId;

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const DAY = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const range = (s: string) => s.replace(" – ", " to ");
const tram = transport.find((t) => t.id === "tram");
const shuttle = transport.find((t) => t.id === "shuttle");
const beach = (id: (typeof beachInfo)[number]["id"]) => beachInfo.find((b) => b.id === id)?.text ?? "";

/** Today's date on the island (YYYY-MM-DD). */
const islandToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

/** The next events on the official calendar, one line each. */
function upcomingLines(limit: number) {
  const today = islandToday();
  return calendarEvents
    .filter((e) => !e.cancelled)
    .map((e) => ({ e, next: e.days.find((d) => d >= today) }))
    .filter((x): x is { e: (typeof calendarEvents)[number]; next: string } => Boolean(x.next))
    .sort((a, b) => a.next.localeCompare(b.next) || a.e.title.localeCompare(b.e.title))
    .slice(0, limit)
    .map(({ e, next }) => `- ${DAY.format(utc(next))}: ${e.title}${e.free ? " (free)" : ""}`);
}

const answers: Record<FixedId, () => string> = {
  upcoming: () => {
    const lines = upcomingLines(5);
    if (!lines.length)
      return `The events calendar on this site doesn't list anything coming up right now. Check the Events page again soon, or call the visitor line at ${visitorLine} for the latest.`;
    return [
      "Here's what's coming up in the Wildwoods:",
      ...lines,
      "Open the Events page for details on each one. Dates can change, so confirm with the organiser before you go.",
    ].join("\n");
  },

  free: () =>
    "Yes! All five miles of beach in the Wildwoods are free, and you don't need a beach tag in any of the towns. The boardwalk is free too, and so is walking onto the amusement piers. You only pay for rides and waterparks; current prices are at moreyspiers.com.",

  kids: () =>
    [
      "Wildwood Crest Beach is a family favourite: a little quieter, with the flat beachfront bike path right beside it. A few tips:",
      `- Set up near a lifeguard stand. ${beach("lifeguards")}`,
      "- Bring buckets: the wide, soft sand is perfect for a sandcastle session.",
      "- In the evening, head to Morey's Piers for kiddie rides, skee-ball and the prize counter.",
    ].join("\n"),

  sunset: () =>
    [
      "The beaches face east, so the ocean gets the sunrise. For sunset, head to the bay side:",
      "- Sunset Lake in Wildwood Crest, true to its name. You can even paddle it by kayak.",
      "- The North Wildwood Seawall along Hereford Inlet.",
      "- A waterfront deck in West Wildwood for a bayside dinner.",
      "- Or ride the Giant Wheel at Mariner's Landing at golden hour and watch the island glow.",
    ].join("\n"),

  rainy: () =>
    [
      "A rainy afternoon can still be a good one:",
      "- Visit the Doo Wop Experience in Fox Park and its collection of restored neon signs (check seasonal hours).",
      "- Play skee-ball and win prizes in the boardwalk arcades.",
      "- See what's on at the Wildwoods Convention Center: shows, expos and sports run all year.",
      "- Finish with seafood by the docks at Otten's Harbor, or dinner on Pacific Avenue.",
    ].join("\n"),

  summer: () =>
    [
      "Summer is the island's busiest and brightest season:",
      "- Fireworks on Friday nights at 10 p.m. from the end of June through Labor Day weekend, set off from the Pine Avenue beach in Wildwood (weather permitting).",
      "- Evening parades, live music and family nights on the boardwalk.",
      "- The National Marbles Tournament on the Wildwood beachfront in early summer.",
      "- Coasters, the Giant Wheel and beachfront waterparks on Morey's Piers.",
      "Exact dates change every year, so check the Events page before you go.",
    ].join("\n"),

  "getting-here": () =>
    [
      "By car, take the Garden State Parkway:",
      ...parkwayExits.map((x) => `- ${x.exit} (${x.road}) for ${x.to}.`),
      "Flying in? Atlantic City International and Philadelphia International are the closest major airports. From Delaware, the Cape May-Lewes Ferry lands a short drive south of the island, and OurBus runs coaches from Philadelphia and New York.",
    ].join("\n"),

  parking: () =>
    [
      "Parking meters are in use on these dates:",
      ...parkingMeters.map((p) => `- ${p.town}: ${range(p.dates)}`),
      "The Visitor Information page has more on parking and getting around, including the tram car and island shuttle.",
    ].join("\n"),

  dogs: () =>
    `${beach("dogs")} Looking for a pet-friendly room? On lodging.wildwoodsnj.com, choose your dates and filter by Pet Friendly.`,

  tram: () =>
    [
      `The yellow boardwalk tram car ${tram ? tram.text.charAt(0).toLowerCase() + tram.text.slice(1) : "runs along the boardwalk in season."}`,
      shuttle ? `For evenings around the island, there's also the shuttle. ${shuttle.text}` : "",
    ]
      .filter(Boolean)
      .join("\n\n"),

  lifeguards: () =>
    [
      `${beach("lifeguards")} Swim near a lifeguard stand and follow the flags.`,
      `${beach("rules")} ${beach("hours")}`,
    ].join("\n\n"),

  stay: () =>
    [
      "It depends on your style:",
      "- Wildwood Crest: retro Doo Wop motels with neon signs and pools, on quieter sands.",
      "- Wildwood: oceanfront hotels a short walk from the beach and the boardwalk.",
      "- North Wildwood: a laid-back beach scene near the lighthouse.",
      "- West Wildwood: bayside vacation homes, great for longer stays and bigger groups.",
      "To book, choose your dates on the official site, lodging.wildwoodsnj.com.",
    ].join("\n"),

  eat: () =>
    [
      "- On the boardwalk: pizza by the slice, fresh-cut fries, saltwater taffy and water ice.",
      "- Otten's Harbor: seafood by the docks where the fishing boats tie up.",
      "- Pacific Avenue: sit-down restaurants, patios and nightlife a few blocks inland.",
      "- Breakfast: a classic shore breakfast in North Wildwood with pancakes, pork roll and coffee.",
    ].join("\n"),

  rides: () =>
    "There are three Morey's Piers on the boardwalk: Surfside Pier in North Wildwood, and Mariner's Landing (home of the Giant Wheel) and Adventure Pier in Wildwood, plus beachfront waterparks. Walking onto the piers is free; you buy tickets for rides and waterparks, and current prices are at moreyspiers.com. Go after dark, when the pier lights come on.",

  bikes: () => bikeInfo.map((b) => `- ${b}`).join("\n"),

  winter: () => {
    const lines = upcomingLines(3);
    return [
      "No, the island doesn't close. Many people live here all year and events run in every season, though rides and some shops are seasonal.",
      ...(lines.length ? ["", "Coming up:", ...lines] : []),
    ].join("\n");
  },

  contact: () =>
    [
      `Call the Wildwoods visitor line at ${visitorLine}.`,
      `For shows and events at the ${conventionCenterContact.name}, call ${conventionCenterContact.phone} (${conventionCenterContact.address}).`,
      "The Contact Us page lists the town halls, beach patrols and information centers. In an emergency, always call 911.",
    ].join("\n"),

  hello: () =>
    "Hi there! I can plan your Wildwoods trip day by day, or help with beaches, the boardwalk, events, where to stay and how to get here. Try \"plan a 3-day trip with my kids\", or ask me anything.",

  thanks: () => "You're welcome! Enjoy the Wildwoods, and ask me anything else about your trip.",
};

/**
 * Words that point to each answer, as word starts ("dog" matches "dogs").
 * In priority order: on a tie, the earlier answer wins.
 */
const keywords: [FixedId, string[]][] = [
  ["dogs", ["dog", "pet", "puppy", "puppies"]],
  ["bikes", ["bike", "bicycl", "cycling", "ebike", "scooter", "surrey"]],
  ["tram", ["tram", "shuttle", "get around", "getting around", "taxi", "cab", "uber", "lyft"]],
  ["parking", ["park ", "parking", "meter", "garage"]],
  ["lifeguards", ["lifeguard", "swim", "safe", "rules", "alcohol", "smok", "glass", "flag"]],
  ["sunset", ["sunset", "sunrise", "golden hour"]],
  ["rainy", ["rain", "indoor", "bad weather", "storm", "cold day"]],
  ["kids", ["kid", "child", "toddler", "little ones", "family", "families", "baby"]],
  ["rides", ["ride", "pier", "coaster", "amusement", "waterpark", "water park", "giant wheel", "arcade", "ticket"]],
  ["stay", ["stay", "hotel", "motel", "lodging", "rental", "accommodation", "room", "airbnb", "sleep"]],
  ["eat", ["eat", "food", "restaurant", "dinner", "lunch", "breakfast", "pizza", "seafood", "hungry", "drink"]],
  ["getting-here", ["get here", "get there", "get to", "drive", "driving", "direction", "airport", "fly", "flight", "ferry", "parkway", "bus", "train", "how far"]],
  ["summer", ["summer", "june", "july", "august", "firework", "parade"]],
  ["winter", ["winter", "open year", "year round", "all year", "off season", "closed", "close"]],
  ["upcoming", ["event", "whats on", "happening", "this week", "weekend", "tonight", "today", "festival", "christmas", "holiday", "december", "january", "concert", "show"]],
  ["free", ["free", "beach tag", "tags", "cost", "pay", "fee", "price", "charge", "expensive"]],
  ["contact", ["contact", "phone", "call", "email", "number", "visitor center", "information center", "talk to"]],
  ["thanks", ["thank", "thx", "cheers"]],
  ["hello", ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"]],
];

type Match = { id: FixedId | "plan"; score: number };

/** The best-matching answer for one message; "plan" is a trip plan. On a tie, the earlier entry wins. */
function bestMatch(text: string): Match | null {
  const q = normalize(text);
  let best: Match | null = null;
  const consider = (id: Match["id"], score: number) => {
    if (score > 0 && (!best || score > best.score)) best = { id, score };
  };
  for (const [id, words] of keywords) {
    // Plans rank after these specific topics and before the broader ones.
    if (id === "kids") consider("plan", planScore(text));
    consider(id, words.filter((w) => q.includes(` ${w}`)).length);
  }
  return best;
}

/** Part of a trip-plan conversation: asks for a plan, or tweaks one ("make it 2 days"). */
const aboutPlan = (text: string) => {
  const b = bestMatch(text);
  return b?.id === "plan" || (isPlanChange(text) && (b?.score ?? 0) < 2);
};

/** The answer for a question button, matched on its exact wording. */
export function presetAnswer(question: string): string | null {
  const q = normalize(question);
  const hit = presetQuestions.find((p) => normalize(p.question) === q);
  if (!hit) return null;
  return hit.id === "plan" ? itineraryAnswer([question]) : answers[hit.id]();
}

/**
 * The best ready-made answer for the latest typed question, or null when none
 * fits. Takes all the visitor's messages, oldest first, so a trip plan can be
 * adjusted over several messages.
 */
export function localAnswer(userMessages: string[]): string | null {
  let start = userMessages.length;
  while (start > 0 && aboutPlan(userMessages[start - 1])) start--;
  const planTalk = userMessages.slice(start);
  if (planTalk.some((t) => bestMatch(t)?.id === "plan")) return itineraryAnswer(planTalk);
  const best = bestMatch(userMessages.at(-1) ?? "");
  return best && best.id !== "plan" ? answers[best.id]() : null;
}

/** For a typed question nothing here covers, while the AI isn't connected. */
export const FALLBACK_ANSWER = `Good question! I don't have an answer for that one yet. I can plan your trip day by day (try "plan a weekend for two"), or help with beaches, events, getting here, parking, where to stay and where to eat. Or call the Wildwoods visitor line at ${visitorLine} to talk to a local.`;
