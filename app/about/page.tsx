import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award } from "lucide-react";
import { JumpNav, PageSection } from "@/components/layout/PageParts";
import { PageShell } from "@/components/layout/PageShell";
import { about } from "@/data/about";
import { getMedia } from "@/data/media";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet the Wildwoods: one New Jersey barrier island with five miles of free beaches, 38 blocks of boardwalk, Doo Wop motels and a family vacation tradition dating from 1895.",
};

export default function AboutPage() {
  const aerial = getMedia("piers-aerial");
  const motel = getMedia("doo-wop-motel-doors");
  const vintage = getMedia("boardwalk-dusk-vintage");
  return (
    <PageShell
      eyebrow="About the Wildwoods"
      title={
        <>
          One island, <span className="display-accent text-sun-400">generations of summers.</span>
        </>
      }
      intro="How a quiet stretch of farmland and fishing boats became the Jersey Shore's home of free beaches, neon and boardwalk nights."
    >
      <JumpNav
        items={[
          { href: "#island", label: "The island" },
          { href: "#history", label: "Our history" },
          { href: "#awards", label: "Awards" },
          { href: "#future", label: "Our future" },
        ]}
      />

      <PageSection id="island" title="The island" className="mt-14">
        <div className="overflow-hidden rounded-[2rem] bg-white ring-1 ring-teal-500/8">
          <div className="grid lg:grid-cols-2">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-96">
              <Image src={aerial.src} alt={aerial.alt} fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center gap-5 p-7 text-lg leading-relaxed text-ink/75 md:p-10">
              {about.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <Link href="/guide#towns" className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-ocean-600 hover:text-teal-600">
                Meet the four towns <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <dl className="grid grid-cols-2 border-t border-teal-500/10 md:grid-cols-4">
            {about.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end p-6 md:p-8">
                <dt className="mt-1 text-ink/70">{f.label}</dt>
                <dd className="font-display text-2xl font-extrabold text-teal-600 md:text-3xl">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </PageSection>

      <PageSection id="history" title="Our history">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-14">
          <ol className="relative flex flex-col gap-9 border-l-2 border-turquoise-300 pl-7 md:pl-9">
            {about.history.map((h) => (
              <li key={h.date} className="relative">
                <span aria-hidden="true" className="absolute -left-[calc(1.75rem+0.5625rem)] top-1.5 size-4 rounded-full bg-sun-500 ring-4 ring-cream md:-left-[calc(2.25rem+0.5625rem)]" />
                <p className="font-semibold text-coral-700">{h.date}</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-teal-600">{h.title}</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-ink/75">{h.text}</p>
              </li>
            ))}
          </ol>
          <div className="grid content-start gap-5 sm:grid-cols-2 lg:sticky lg:top-28 lg:grid-cols-1 lg:self-start">
            {[vintage, motel].map((m) => (
              <div key={m.id} className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
                <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 352px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      <PageSection id="awards" title="Awards" intro="A few of the lists and prizes the island has picked up over the years.">
        <ul className="grid gap-4 sm:grid-cols-2">
          {about.awards.map((a) => (
            <li key={a.title} className="flex gap-4 rounded-[1.75rem] bg-white p-6 ring-1 ring-teal-500/8">
              <Award className="mt-0.5 size-6 shrink-0 text-orange-500" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold leading-snug text-teal-600">{a.title}</h3>
                <p className="mt-1 text-ink/70">
                  {a.by}
                  {a.year && `, ${a.year}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <a
          href={about.awardsHref}
          target="_blank"
          rel="noopener"
          className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-ocean-600 hover:text-teal-600"
        >
          See the full list <ArrowUpRight className="size-5" aria-hidden="true" />
          <span className="sr-only">(opens wildwoodsnj.com in a new tab)</span>
        </a>
      </PageSection>

      <section id="future" aria-labelledby="future-title" className="mt-20 rounded-[2.5rem] bg-teal-500 p-8 text-white md:p-12">
        <h2 id="future-title" className="display text-5xl md:text-6xl">
          Our future
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/85">
          The island&rsquo;s towns, businesses and tourism officials share a long-term plan. These are some of the projects in it.
        </p>
        <ul className="mt-8 grid gap-x-10 gap-y-4 sm:grid-cols-2">
          {about.future.map((f) => (
            <li key={f} className="border-t border-white/20 pt-4 text-lg leading-snug">
              {f}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="more-title" className="mt-20">
        <h2 id="more-title" className="font-display text-2xl font-bold text-teal-600">
          More on the official site
        </h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {about.more.map((m) => (
            <li key={m.href}>
              <a
                href={m.href}
                target="_blank"
                rel="noopener"
                className="group flex h-full items-start justify-between gap-4 rounded-[1.75rem] bg-white p-6 ring-1 ring-teal-500/8 transition hover:ring-teal-500/40"
              >
                <span>
                  <span className="block font-display text-xl font-bold text-teal-600">{m.title}</span>
                  <span className="mt-1 block text-ink/70">{m.text}</span>
                  <span className="sr-only">(opens wildwoodsnj.com in a new tab)</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-ocean-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[2.5rem] bg-sun-500 p-8 text-teal-700 md:flex-row md:items-center md:p-10">
        <div>
          <p className="display text-4xl md:text-5xl">Come and see it</p>
          <p className="mt-2 font-medium">Directions, beach rules, parking and getting around, all on one page.</p>
        </div>
        <Link
          href="/visitor-information"
          className="inline-flex h-14 shrink-0 items-center gap-2 rounded-full bg-teal-500 px-7 font-semibold text-white transition hover:bg-teal-600"
        >
          Visitor information <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </PageShell>
  );
}
