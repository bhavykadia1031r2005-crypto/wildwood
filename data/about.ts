/**
 * About page content. Facts come from the official Wildwoods tourism site
 * (wildwoodsnj.com/about-the-wildwoods/ and its history, future and awards
 * pages, read Dec 14, 2026); the wording is our own.
 */

const SITE = "https://wildwoodsnj.com";

export const about = {
  intro: [
    "The Wildwoods share one barrier island at the southern tip of New Jersey: wide, free beaches on the ocean side, quiet bays on the other, and a boardwalk that lights up every summer night.",
    "It's an easy drive from Philadelphia, New York, Baltimore and Washington, which is why so many families come back to the same stretch of sand year after year.",
  ],
  facts: [
    { value: "5 miles", label: "of free beaches" },
    { value: "38 blocks", label: "of boardwalk" },
    { value: "3 piers", label: "of rides, plus waterparks" },
    { value: "160+", label: "events a year" },
  ],
  history: [
    {
      date: "Before 1609",
      title: "Lenni Lenape land",
      text: "The Lenni Lenape are among the earliest known people of Five Mile Beach, long before any ship charted the coast.",
    },
    {
      date: "1609",
      title: "The Half Moon sails past",
      text: "Henry Hudson enters Delaware Bay on August 28. His crewman Robert Juet writes about the beauty of the shore, and the ship moves on.",
    },
    {
      date: "1717",
      title: "Four owners, mostly farmland",
      text: "The West Jersey Society passes the land to four investors, who use it mainly for farming.",
    },
    {
      date: "After the Civil War",
      title: "A fishing village",
      text: "Scandinavian fishermen settle at the north end of the island and call it Anglesea.",
    },
    {
      date: "1895",
      title: "Family fun begins",
      text: "The year the Wildwoods count their family vacation tradition from.",
    },
    {
      date: "1949",
      title: "Watch the tram car, please",
      text: "The yellow tram cars start rolling along the boardwalk. They still do.",
    },
    {
      date: "1950s–60s",
      title: "Doo Wop and rock ’n’ roll",
      text: "Big-name acts play the island while neon signs, bright doors and space-age motels go up block after block. The look is now known nationally as Doo Wop.",
    },
  ],
  awards: [
    { title: "Best Boardwalk, 10Best Readers' Choice Awards", by: "USA Today", year: "2025 and 2026" },
    { title: "One of the best dog-friendly parks and beaches in the U.S.", by: "HGTV" },
    { title: "One of the 9 best beaches in New Jersey", by: "Lonely Planet" },
    { title: "One of 15 top romantic getaways in New Jersey", by: "U.S. News & World Report" },
    { title: "One of 19 of the best boardwalks in America", by: "CNN Travel" },
    { title: "New Jersey Tourism Excellence Award", by: "NJTIA", year: "2021" },
  ],
  awardsHref: `${SITE}/about-the-wildwoods/awards-and-accolades/`,
  future: [
    "New parks and recreation facilities across the island",
    "Upgrading and resurfacing the boardwalk",
    "Refurbished boardwalk storefronts",
    "An Oak Avenue extension linking the boardwalk to downtown Wildwood",
    "The Pacific Avenue redevelopment project",
    "A new gateway design for North Wildwood",
  ],
  more: [
    { title: "In the news", text: "Stories and press about the island", href: `${SITE}/in-the-news/` },
    { title: "Photos and videos", text: "The official galleries", href: `${SITE}/about-the-wildwoods/photos-and-videos/` },
    { title: "Press room", text: "Contacts and material for media", href: `${SITE}/business-info/press-room/` },
  ],
};
