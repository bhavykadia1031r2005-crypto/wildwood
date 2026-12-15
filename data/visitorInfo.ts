/**
 * Visitor information, based on the official Wildwoods tourism site
 * (wildwoodsnj.com/visitor-information/ and its directions, beach, bicycling,
 * boating and FAQ pages, read Dec 14, 2026); the wording is our own. Fares,
 * hours and seasonal dates change, so the page shows when they were read.
 */

export const VISITOR_INFO_AS_OF = "Dec 14, 2026";

export const directions: { from: string; route: string }[] = [
  { from: "Philadelphia", route: "Atlantic City Expressway to Exit 7 South, then the Garden State Parkway South." },
  { from: "New York and points north", route: "Garden State Parkway South all the way." },
  { from: "Delaware Memorial Bridge", route: "Route 40 East to Route 55 South, then Route 47 South into the Wildwoods." },
  { from: "Cape May and the Cape May–Lewes Ferry", route: "Garden State Parkway North to Exit 4A." },
  { from: "Atlantic City Airport", route: "County Route 563 to Route 322 East, then the Garden State Parkway South." },
  { from: "Montreal and Quebec City", route: "I-87 South to US Route 9 South and the Garden State Parkway South." },
];

export const parkwayExits = [
  { exit: "Exit 6", road: "Route 147", to: "North Wildwood" },
  { exit: "Exit 4A", road: "Route 47", to: "Wildwood and Wildwood Crest" },
];

export type Transport = { id: "tram" | "shuttle" | "transit" | "bus" | "taxi"; title: string; text: string; phones: { label?: string; number: string }[]; website?: { label: string; href: string } };

export const transport: Transport[] = [
  {
    id: "tram",
    title: "Boardwalk tram car",
    text: "Runs in season from 16th Street in North Wildwood to Cresse Avenue, from 11 a.m. until the piers close. Hop on or off anywhere: $5 one way, about 30 minutes end to end.",
    phones: [{ number: "609-523-8726" }],
  },
  {
    id: "shuttle",
    title: "Island shuttle",
    text: "Diamond Beach to Olde New Jersey Avenue, May through September from 5 p.m. It stops on demand and costs $3 one way. Every shuttle has a wheelchair lift. The free Jitney Surfer app shows the routes.",
    phones: [],
  },
  {
    id: "transit",
    title: "NJ Transit",
    text: "Buses around the island and to nearby towns, from the Wildwood terminal at 451 Washington Avenue.",
    phones: [{ number: "973-275-5555" }],
    website: { label: "njtransit.com", href: "https://www.njtransit.com/" },
  },
  {
    id: "bus",
    title: "OurBus",
    text: "Regular coach service from Philadelphia and New York.",
    phones: [{ number: "844-800-6828" }],
    website: { label: "ourbus.com", href: "https://www.ourbus.com/" },
  },
  {
    id: "taxi",
    title: "Taxis",
    text: "Local cab companies:",
    phones: [
      { label: "Yellow Cab", number: "609-522-0555" },
      { label: "Caribbean Cab", number: "609-523-8000" },
      { label: "Checker Cab", number: "609-522-1431" },
    ],
  },
];

export const beachInfo: { id: "free" | "lifeguards" | "rules" | "hours" | "dogs" | "surf"; title: string; text: string }[] = [
  { id: "free", title: "Free, no tags", text: "All five miles of beach are free. You don't need a beach tag in any of the towns." },
  { id: "lifeguards", title: "Lifeguards", text: "On duty daily from 10 a.m. to 5:30 p.m., Memorial Day weekend through Labor Day." },
  { id: "rules", title: "Leave at home", text: "Smoking, glass containers, barbecues and alcohol aren't allowed on the beach." },
  { id: "hours", title: "Closed overnight", text: "From May through September the beach closes from 10 p.m. to 6 a.m., and from 9 p.m. in North Wildwood." },
  {
    id: "dogs",
    title: "Dogs",
    text: "Leashed dogs are welcome on the beaches from October to May. There are dog beaches at Glenwood Avenue in Wildwood and 24th Avenue in North Wildwood. Dogs are never allowed on the boardwalk.",
  },
  {
    id: "surf",
    title: "Surfing",
    text: "North Wildwood: the Inlet and 3rd Avenue. Wildwood: Andrews Avenue. Wildwood Crest: Rambler/Orchid, Myrtle/Primrose, Cardinal/Sweetbriar and Crocus/Aster Roads.",
  },
];

export const bikeInfo = [
  "Follow a free route of about 12 miles round trip, from the Wildwood Crest dunes path to the North Wildwood sea wall.",
  "Ride the boardwalk from 5 a.m. to 1 p.m. daily. E-bikes, scooters and anything else with a motor aren't allowed.",
  "Use the bikes-only lane on Surf Avenue in North Wildwood, from 1st to 26th Avenue.",
  "Rent a bike in town. Most shops open at 6 a.m. in season.",
];

export const boatInfo: { place: string; text: string; phone?: string }[] = [
  { place: "North Wildwood", text: "Two ramps with parking at 5th Avenue and the bay. There is a launch fee.", phone: "609-522-6266" },
  { place: "Wildwood Crest", text: "Ramps at New Jersey Avenue and Orchid Road, and at Park Boulevard and Sweet Briar Road." },
  { place: "Kayaks", text: "Launch at Sunset Lake, Miami and New Jersey Avenues in Wildwood Crest, 6 a.m. to 7 p.m." },
];

export const parkingMeters = [
  { town: "North Wildwood", dates: "May 15 – September 30" },
  { town: "Wildwood", dates: "May 9 – October 31" },
  { town: "Wildwood Crest", dates: "May 15 – September 15" },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "Does it cost anything to visit?",
    a: "No. The beaches and boardwalk are free, and so is walking onto the amusement piers. You buy tickets for the rides and waterparks; current prices are at moreyspiers.com.",
  },
  {
    q: "When do the boardwalk shops open for the season?",
    a: "Some open in mid-April, and all of them are open by Memorial Day weekend.",
  },
  {
    q: "When does the tram car start running?",
    a: "On weekends from the end of May, then every day from around mid-June.",
  },
  {
    q: "When are the fireworks?",
    a: "Fridays at 10 p.m. from the end of June through Labor Day weekend, weather permitting. They're set off from the Pine Avenue beach in Wildwood and can be seen from most of the island.",
  },
  {
    q: "Does the island close in winter?",
    a: "No. Many people live here all year, and events run in every season. Rides and some shops are seasonal.",
  },
  {
    q: "Can I get onto the beach with a wheelchair?",
    a: "Yes. Call the beach patrol for the town you're visiting and they'll help with access. Their numbers are in the beach section above.",
  },
  {
    q: "Can I rent a wheelchair?",
    a: "The Convention Center and boardwalk don't supply them. Wildwood Rental Supply does: 609-522-2724.",
  },
  {
    q: "Are there pet-friendly places to stay?",
    a: "Yes. On the official booking site, lodging.wildwoodsnj.com, choose your dates and then filter by “Pet Friendly”.",
  },
];
