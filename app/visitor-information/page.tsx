import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bike, Bus, BusFront, CarTaxiFront, ChevronDown, Clock, Dog, LifeBuoy, Sailboat, TramFront, TicketX, Waves, CigaretteOff } from "lucide-react";
import { JumpNav, PageSection, PhoneLink } from "@/components/layout/PageParts";
import { Notice, PageShell } from "@/components/layout/PageShell";
import { beachPatrols } from "@/data/contact";
import { getMedia } from "@/data/media";
import { beachInfo, bikeInfo, boatInfo, directions, faqs, parkingMeters, parkwayExits, transport, VISITOR_INFO_AS_OF } from "@/data/visitorInfo";

export const metadata: Metadata = {
  title: "Visitor Information",
  description: "Directions, parking, the tram car and shuttles, beach rules, lifeguards, biking, boat ramps and answers to common questions about visiting the Wildwoods.",
};

const beachIcons = { free: TicketX, lifeguards: LifeBuoy, rules: CigaretteOff, hours: Clock, dogs: Dog, surf: Waves } as const;
const transportIcons = { tram: TramFront, shuttle: BusFront, transit: Bus, bus: Bus, taxi: CarTaxiFront } as const;

export default function VisitorInformationPage() {
  const beach = getMedia("north-wildwood-beach-18th");
  return (
    <PageShell
      eyebrow="Visitor information"
      title={
        <>
          Know before <span className="display-accent whitespace-nowrap text-sun-400">you go.</span>
        </>
      }
      intro="How to get here, where to park, what the beach rules are and how to get around once you've arrived."
    >
      <JumpNav
        items={[
          { href: "#directions", label: "Directions" },
          { href: "#getting-around", label: "Getting around" },
          { href: "#parking", label: "Parking" },
          { href: "#beach", label: "Beach information" },
          { href: "#biking", label: "Biking and boating" },
          { href: "#faq", label: "FAQ" },
        ]}
      />

      <PageSection id="directions" title="Directions" intro="Most routes end on the Garden State Parkway. Your exit depends on the town you're heading for." className="mt-14">
        <ul className="grid gap-4 sm:grid-cols-2">
          {parkwayExits.map((e) => (
            <li key={e.exit} className="rounded-[2rem] bg-teal-500 p-7 text-white">
              <p className="display text-5xl text-sun-400">{e.exit}</p>
              <p className="mt-3 text-lg">
                <span className="font-bold">{e.to}</span> via {e.road}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 divide-y divide-teal-500/10 rounded-[2rem] bg-white px-7 ring-1 ring-teal-500/8">
          {directions.map((d) => (
            <div key={d.from} className="grid gap-1 py-5 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-8">
              <dt className="font-semibold text-teal-600">From {d.from}</dt>
              <dd className="leading-relaxed text-ink/75">{d.route}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-2xl leading-relaxed text-ink/75">
          <strong className="text-teal-600">Going to the Convention Center?</strong> Take Exit 4A and follow Route 47 (Rio Grande Avenue) for 2.3 miles. Turn left on Ocean Avenue; it&rsquo;s on your right.
        </p>
      </PageSection>

      <PageSection id="getting-around" title="Getting around">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {transport.map((t, i) => {
            const Icon = transportIcons[t.id];
            return (
              <li key={t.id} className={`rounded-[2rem] bg-white p-7 ring-1 ring-teal-500/8 ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${t.id === "taxi" ? "md:col-span-2" : ""}`}>
                <Icon className="size-7 text-orange-500" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold text-teal-600">{t.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/75">{t.text}</p>
                {(t.phones.length > 0 || t.website) && (
                  <ul className="mt-3 flex flex-col gap-1.5">
                    {t.phones.map((p) => (
                      <li key={p.number} className="text-ink/75">
                        {p.label && `${p.label}: `}
                        <PhoneLink phone={p.number} label={p.label ?? t.title} />
                      </li>
                    ))}
                    {t.website && (
                      <li>
                        <a href={t.website.href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-ocean-600 hover:underline">
                          {t.website.label} <ArrowUpRight className="size-4" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    )}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </PageSection>

      <PageSection id="parking" title="Parking" intro="Street meters only run in season, and each town sets its own dates.">
        <dl className="grid gap-4 sm:grid-cols-3">
          {parkingMeters.map((p) => (
            <div key={p.town} className="rounded-[1.75rem] bg-white p-6 ring-1 ring-teal-500/8">
              <dt className="font-display text-xl font-bold text-teal-600">{p.town}</dt>
              <dd className="mt-1 text-ink/75">{p.dates}</dd>
            </div>
          ))}
        </dl>
      </PageSection>

      <PageSection id="beach" title="Beach information">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] md:aspect-[21/9]">
          <Image src={beach.src} alt={beach.alt} fill sizes="(min-width: 1100px) 1036px, 100vw" className="object-cover" />
        </div>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {beachInfo.map((b) => {
            const Icon = beachIcons[b.id];
            return (
              <li key={b.id} className="rounded-[2rem] bg-white p-6 ring-1 ring-teal-500/8">
                <Icon className="size-7 text-orange-500" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold text-teal-600">{b.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/75">{b.text}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 rounded-[2rem] bg-turquoise-50 p-7 ring-1 ring-turquoise-200 md:p-9">
          <h3 className="font-display text-2xl font-bold text-teal-600">Beach access and first aid</h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink/75">Need a surf chair or help getting across the sand? Call the beach patrol for the town you&rsquo;re in.</p>
          <ul className="mt-5 grid gap-5 sm:grid-cols-3">
            {beachPatrols.map((p) => (
              <li key={p.name}>
                <p className="font-semibold text-ink">{p.name}</p>
                <p className="text-ink/70">{p.base}</p>
                <PhoneLink phone={p.phone} label={`${p.name} beach patrol`} />
              </li>
            ))}
          </ul>
        </div>
      </PageSection>

      <PageSection id="biking" title="Biking and boating">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-[2rem] bg-white p-7 ring-1 ring-teal-500/8">
            <Bike className="size-7 text-orange-500" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl font-bold text-teal-600">By bike</h3>
            <ul className="mt-2 divide-y divide-teal-500/10">
              {bikeInfo.map((b) => (
                <li key={b} className="py-3.5 leading-relaxed text-ink/75">
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[2rem] bg-white p-7 ring-1 ring-teal-500/8">
            <Sailboat className="size-7 text-orange-500" aria-hidden="true" />
            <h3 className="mt-4 font-display text-2xl font-bold text-teal-600">Boat ramps and kayak launches</h3>
            <ul className="mt-2 divide-y divide-teal-500/10">
              {boatInfo.map((b) => (
                <li key={b.place} className="py-3.5 leading-relaxed text-ink/75">
                  <p className="font-semibold text-ink">{b.place}</p>
                  {b.text} {b.phone && <PhoneLink phone={b.phone} label={`${b.place} boat ramps`} />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PageSection>

      <PageSection id="faq" title="Common questions">
        <div className="divide-y divide-teal-500/10 rounded-[2rem] bg-white px-7 ring-1 ring-teal-500/8">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-bold text-teal-600 [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-ocean-600 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="max-w-prose pb-6 leading-relaxed text-ink/75">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-6">
          <Notice>
            Fares, hours and dates as listed on wildwoodsnj.com on {VISITOR_INFO_AS_OF}. They change from season to season, so check with the operator or town before you travel.
          </Notice>
        </div>
      </PageSection>

      <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[2.5rem] bg-sun-500 p-8 text-teal-700 md:flex-row md:items-center md:p-10">
        <div>
          <p className="display text-4xl md:text-5xl">Still have a question?</p>
          <p className="mt-2 font-medium">Call the visitor line or find the right local office.</p>
        </div>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center gap-2 rounded-full bg-teal-500 px-7 font-semibold text-white transition hover:bg-teal-600">
          Contact us <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </PageShell>
  );
}
