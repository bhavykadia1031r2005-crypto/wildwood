/**
 * Contact details published on the official Wildwoods tourism site
 * (wildwoodsnj.com/contact-us/ and /visitor-information/community-directory/,
 * read Dec 14, 2026). NEXT_PUBLIC_CONTACT_* and NEXT_PUBLIC_SOCIAL_* values in
 * `lib/site.ts` take priority over the visitor line and social links here.
 */

export type DirectoryEntry = { name: string; address?: string; phone: string; website?: string };

export const CONTACT_AS_OF = "Dec 14, 2026";

export const visitorLine = "800-992-9732";

export const conventionCenterContact = {
  name: "Wildwoods Convention Center",
  address: "4501 Boardwalk, Wildwood, NJ 08260",
  phone: "609-729-9000",
};

export const officialSocial = {
  facebook: "https://www.facebook.com/wildwoodsnewjersey/",
  instagram: "https://www.instagram.com/wildwoodsnj/",
  youtube: "https://www.youtube.com/user/wildwoodsnj",
  tiktok: "https://www.tiktok.com/@wildwoodsnj",
};

/**
 * The official pages disagree on Wildwood's beach patrol number: the beach and
 * FAQ pages give 609-522-8258 (used here), the directory gives 609-522-5852.
 */
export const beachPatrols: (DirectoryEntry & { base: string })[] = [
  { name: "North Wildwood", phone: "609-522-7500", base: "First aid station, 15th Avenue" },
  { name: "Wildwood", phone: "609-522-8258", base: "Lincoln Avenue and the beach" },
  { name: "Wildwood Crest", phone: "609-522-3825", base: "Rambler Road and the beach" },
];

export const directory: { id: string; title: string; entries: DirectoryEntry[] }[] = [
  {
    id: "information-centers",
    title: "Information centers",
    entries: [
      { name: "Greater Wildwood Chamber of Commerce", address: "3306 Pacific Avenue, Wildwood", phone: "609-729-4000" },
      { name: "Greater Wildwood Hotel/Motel Association", address: "1 South Route 47, Wildwood", phone: "609-522-4546" },
      { name: "North Wildwood Boardwalk Information Center", address: "2200 Boardwalk, North Wildwood", phone: "609-522-8686" },
      { name: "Wildwood Crest Tourism Information Center", address: "Rambler Road and the beach, Wildwood Crest", phone: "609-522-0221" },
    ],
  },
  {
    id: "town-halls",
    title: "Town halls",
    entries: [
      { name: "City of North Wildwood", address: "901 Atlantic Avenue, North Wildwood", phone: "609-522-2030", website: "https://www.northwildwood.com/" },
      { name: "City of Wildwood", address: "4400 New Jersey Avenue, Wildwood", phone: "609-522-2444", website: "https://wildwoodnj.gov/" },
      { name: "Borough of Wildwood Crest", address: "6101 Pacific Avenue, Wildwood Crest", phone: "609-522-5176", website: "https://wildwoodcrest.org/" },
    ],
  },
  {
    id: "beach-patrol",
    title: "Beach patrol",
    entries: beachPatrols.map(({ base, ...b }) => ({ ...b, address: base })),
  },
  {
    id: "police",
    title: "Police",
    entries: [
      { name: "North Wildwood Police", phone: "609-522-2411" },
      { name: "Wildwood Police", phone: "609-522-0222" },
      { name: "Wildwood Crest Police", phone: "609-522-2456" },
    ],
  },
];
