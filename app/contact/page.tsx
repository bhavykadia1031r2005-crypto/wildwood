import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { VenueMap } from "@/components/contact/VenueMap";
import { PageSection, PhoneLink, telHref } from "@/components/layout/PageParts";
import { Notice, PageShell } from "@/components/layout/PageShell";
import { CONTACT_AS_OF, conventionCenterContact, directory, officialSocial, visitorLine } from "@/data/contact";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call the Wildwoods visitor line, find the Convention Center, and look up information centers, town halls, beach patrol and police.",
};

const help = [
  { title: "Planning a trip", text: "Directions, parking, beach rules and common questions", href: "/visitor-information" },
  { title: "What's on", text: "Festivals, races and concerts by month", href: "/events" },
  { title: "Business and meetings", text: "Listings, the press room and the Convention Center", href: "/business-info" },
];

const socialLabels = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" } as const;

export default function ContactPage() {
  const phone = siteConfig.contact.phone || visitorLine;
  const { email, address } = siteConfig.contact;
  const venue = conventionCenterContact;
  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venue.name}, ${venue.address}`)}`;

  return (
    <PageShell
      eyebrow="Contact us"
      title={
        <>
          Give us <span className="display-accent text-sun-400">a ring.</span>
        </>
      }
      intro="Questions about a trip, an event or a place to stay? Call the visitor line, or find the right local office below."
    >
      <section aria-labelledby="visitor-line-title" className="rounded-[2.5rem] bg-sun-500 p-8 text-teal-700 md:p-12">
        <h2 id="visitor-line-title" className="text-lg font-bold">
          Wildwoods visitor line
        </h2>
        <a href={telHref(phone)} className="display mt-3 flex items-center gap-4 text-[clamp(2.4rem,9vw,6rem)] tabular-nums underline-offset-8 hover:underline">
          <Phone className="size-[0.6em] shrink-0" aria-hidden="true" /> {phone}
        </a>
        {(email || address) && (
          <address className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-lg font-semibold not-italic">
            {email && (
              <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
                <Mail className="size-5" aria-hidden="true" /> {email}
              </a>
            )}
            {address && (
              <span className="inline-flex min-h-11 items-center gap-2">
                <MapPin className="size-5" aria-hidden="true" /> {address}
              </span>
            )}
          </address>
        )}
      </section>

      <p className="mt-5 rounded-3xl bg-coral-100 p-5 leading-relaxed text-teal-800">
        <strong>In an emergency, call 911.</strong> On the beach, tell the nearest lifeguard.
      </p>

      <PageSection id="visit" title="Find us">
        <div className="grid overflow-hidden rounded-[2rem] bg-white ring-1 ring-teal-500/8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
          <div className="flex flex-col items-start gap-4 p-7 md:p-9">
            <h3 className="font-display text-2xl font-bold text-teal-600">{venue.name}</h3>
            <address className="leading-relaxed not-italic text-ink/75">
              {venue.address}
              <br />
              <PhoneLink phone={venue.phone} label={venue.name} />
            </address>
            <p className="leading-relaxed text-ink/75">On the boardwalk, with a visitor information center inside.</p>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener"
              className="mt-2 inline-flex h-12 items-center gap-2 rounded-full bg-teal-500 px-6 font-semibold text-white transition hover:bg-teal-600"
            >
              <Navigation className="size-4" aria-hidden="true" /> Get directions
              <span className="sr-only">(opens Google Maps in a new tab)</span>
            </a>
          </div>
          <VenueMap />
        </div>
      </PageSection>

      <PageSection id="directory" title="Local numbers">
        <div className="grid gap-5 md:grid-cols-2">
          {directory.map((group) => (
            <section key={group.id} aria-labelledby={`${group.id}-title`} className="rounded-[2rem] bg-white p-7 ring-1 ring-teal-500/8">
              <h3 id={`${group.id}-title`} className="font-display text-2xl font-bold text-teal-600">
                {group.title}
              </h3>
              <ul className="mt-3 divide-y divide-teal-500/10">
                {group.entries.map((e) => (
                  <li key={e.name} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                    <div>
                      <p className="font-semibold text-ink">{e.name}</p>
                      {e.address && <p className="text-ink/70">{e.address}</p>}
                      {e.website && (
                        <a href={e.website} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-ocean-600 hover:underline">
                          Website <ArrowUpRight className="size-4" aria-hidden="true" />
                          <span className="sr-only">for {e.name} (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                    <PhoneLink phone={e.phone} label={e.name} className="tabular-nums" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="mt-6">
          <Notice>Numbers and addresses as listed on wildwoodsnj.com on {CONTACT_AS_OF}. Some offices keep seasonal hours, so call before you visit.</Notice>
        </div>
      </PageSection>

      <PageSection id="help" title="Quick answers">
        <ul className="grid gap-4 md:grid-cols-3">
          {help.map((h) => (
            <li key={h.href}>
              <Link href={h.href} className="group flex h-full items-start justify-between gap-4 rounded-[1.75rem] bg-teal-500 p-6 text-white transition hover:bg-teal-600">
                <span>
                  <span className="block font-display text-xl font-bold">{h.title}</span>
                  <span className="mt-1 block text-white/80">{h.text}</span>
                </span>
                <ArrowRight className="mt-1 size-5 shrink-0 text-sun-400 transition group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="mr-2 font-semibold text-teal-600">Follow the Wildwoods</p>
          {(Object.keys(socialLabels) as (keyof typeof socialLabels)[]).map((key) => (
            <a
              key={key}
              href={siteConfig.social[key] || officialSocial[key]}
              target="_blank"
              rel="noopener me"
              className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-teal-600 ring-1 ring-teal-500/15 transition-colors hover:bg-sun-500"
            >
              {socialLabels[key]}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
        </div>
      </PageSection>
    </PageShell>
  );
}
