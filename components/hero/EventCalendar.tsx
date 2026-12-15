"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { SaveButton } from "@/components/wishlist/SaveButton";
import { calendarEvents } from "@/data/eventsCalendar";
import type { SignatureEvent } from "@/data/events";
import { useContent } from "@/lib/cms/store";
import { useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const INTERVAL = 6500;
const ease = [0.16, 1, 0.3, 1] as const;
/** Most upcoming dated events to show, so a long calendar feed doesn't make the flip cycle endless. */
const MAX_DATED = 12;

/* Tear-off calendar: going forward, the current page flips up off its top edge. */
const page: Variants = {
  enter: (dir: number) => (dir > 0 ? { opacity: 0, y: 12, rotateX: 0, zIndex: 1 } : { opacity: 0, rotateX: -95, zIndex: 2 }),
  center: { opacity: 1, y: 0, rotateX: 0, zIndex: 2, transition: { duration: 0.6, ease } },
  exit: (dir: number) =>
    dir > 0
      ? { opacity: 0, rotateX: -100, zIndex: 3, transition: { duration: 0.55, ease: [0.55, 0, 0.75, 0.2] } }
      : { opacity: 0, y: 12, zIndex: 1, transition: { duration: 0.3 } },
};

/** One page of the calendar: a dated event from the official calendar, or a yearly event described by month. */
type CalendarPage = {
  key: string;
  saveType: "calendar" | "event";
  id: string;
  title: string;
  /** Month tab in the strip under the header; pages next to each other with the same tab share it. */
  tab: string;
  /** Sort order: the date, or the next time the month comes round. */
  sortKey: string;
  /** Band above the big text on the tile. */
  band: string;
  /** Big text on the tile: a day number or a month. */
  big: string;
  /** Line under the title: where it is, or when. */
  meta: { kind: "place" | "date"; text: string };
  text: string;
  note: string;
  link: { label: string; href: string };
};

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const WEEKDAY_DAY = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const MONTH_DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const nextDay = (iso: string) => new Date(utc(iso).getTime() + 864e5).toISOString().slice(0, 10);

/** The visitor's own date (YYYY-MM-DD); null while rendering on the server. */
const noSubscribe = () => () => {};
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const useToday = () => useSyncExternalStore(noSubscribe, localToday, () => null);

/** Upcoming events on the official calendar from today, in date order. */
function upcomingPages(today: string): CalendarPage[] {
  const upcoming = calendarEvents
    .filter((e) => !e.cancelled)
    .map((e) => ({ e, days: e.days.filter((d) => d >= today) }))
    .filter((x) => x.days.length > 0)
    // Same day: free events first, then the one that ends soonest.
    .sort(
      (a, b) =>
        a.days[0].localeCompare(b.days[0]) ||
        Number(b.e.free) - Number(a.e.free) ||
        a.e.end.localeCompare(b.e.end) ||
        a.e.title.localeCompare(b.e.title),
    )
    .slice(0, MAX_DATED);

  return upcoming.map(({ e, days }) => {
    const first = days[0];
    const last = days[days.length - 1];
    const back2back = days.every((d, i) => i === 0 || d === nextDay(days[i - 1]));
    const when =
      days.length === 1
        ? WEEKDAY_DAY.format(utc(first))
        : back2back
          ? `${WEEKDAY_DAY.format(utc(first))} – ${WEEKDAY_DAY.format(utc(last))}`
          : days.length === 2
            ? `${WEEKDAY_DAY.format(utc(first))} & ${MONTH_DAY.format(utc(last))}`
            : `${WEEKDAY_DAY.format(utc(first))} + ${days.length - 1} more dates`;
    return {
      key: `cal-${e.id}`,
      saveType: "calendar",
      id: e.id,
      title: e.title,
      tab: MONTH.format(utc(first)),
      sortKey: first,
      band: MONTH.format(utc(first)),
      big: String(utc(first).getUTCDate()),
      meta: { kind: "date", text: e.free ? `${when} · Free` : when },
      text: e.summary,
      note: "From the official events calendar",
      link: { label: "Details", href: `/events#ev-${encodeURIComponent(e.id)}` },
    };
  });
}

const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * When a yearly event next comes round, for sorting: its first month this year,
 * or next year once that month has passed. After the dated events of the same
 * month; year-round and unrecognised months go last.
 */
function yearlySortKey(e: SignatureEvent, today: string | null) {
  const m = MONTH_NAMES.indexOf((e.tab || e.month).trim().slice(0, 3).toLowerCase());
  if (m < 0 || !today) return "9999";
  const year = Number(today.slice(0, 4)) + (m + 1 < Number(today.slice(5, 7)) ? 1 : 0);
  return `${year}-${String(m + 1).padStart(2, "0")}-99`;
}

const yearlyPage = (e: SignatureEvent, today: string | null): CalendarPage => ({
  key: e.id,
  saveType: "event",
  id: e.id,
  title: e.title,
  tab: e.tab,
  sortKey: yearlySortKey(e, today),
  band: e.band,
  big: e.month,
  meta: { kind: "place", text: e.location },
  text: e.text,
  note: "Dates vary yearly",
  link: { label: "All events", href: "/events" },
});

/**
 * Hero events widget, flipping like a desk calendar through the months in order
 * from today: dated events from the official calendar (data/eventsCalendar.ts)
 * and the yearly signature events, which have a month but no date (editable in
 * the content editor).
 */
export function EventCalendar({ paused }: { paused: boolean }) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [hold, setHold] = useState(false);
  const reduced = useReducedMotion();
  const signatureEvents = useContent("events");
  const today = useToday();
  const pages = useMemo(() => {
    const yearly = signatureEvents.map((e) => yearlyPage(e, today));
    if (!today) return yearly; // On the server: content-editor order, until the visitor's date is known.
    // Stable sort, so yearly events in the same month keep their editor order.
    return [...upcomingPages(today), ...yearly].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [today, signatureEvents]);
  const count = pages.length;
  const auto = !paused && !hold && !reduced && count > 1;
  const at = index % count;
  const current = pages[at];
  // One tab per run of pages in the same month, e.g. Dec (8 events), Jan, May…
  const months = useMemo(
    () =>
      pages.reduce<{ tab: string; first: number; size: number }[]>((out, p, i) => {
        const last = out[out.length - 1];
        if (last && last.tab === p.tab) last.size++;
        else out.push({ tab: p.tab, first: i, size: 1 });
        return out;
      }, []),
    [pages],
  );
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auto) return;
    const t = window.setInterval(() => {
      setDir(1);
      setIndex((i) => (i + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(t);
  }, [auto, count, index]);

  // Keep the current tab visible in the strip (scrolls the strip only, never the page).
  useEffect(() => {
    const el = strip.current;
    const tab = el?.querySelector<HTMLElement>("[aria-current]");
    if (!el || !tab) return;
    const left = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2;
    el.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [index, count, reduced]);

  const go = (next: number, direction: number) => {
    setDir(direction);
    setIndex((next + count) % count);
  };

  return (
    <aside
      aria-labelledby="hero-calendar-title"
      className="relative w-full max-w-[290px] pt-2.5"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      }}
    >
      {/* Pages stacked behind */}
      <div aria-hidden="true" className="absolute inset-x-3 -bottom-2 top-5 rotate-[2.5deg] rounded-[1.35rem] bg-white/35" />
      <div aria-hidden="true" className="absolute inset-x-1.5 -bottom-1 top-4 -rotate-[1.5deg] rounded-[1.35rem] bg-white/60" />
      {/* Binding rings */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 flex justify-center gap-20">
        <span className="h-5 w-2.5 rounded-full bg-teal-900 ring-2 ring-sun-400" />
        <span className="h-5 w-2.5 rounded-full bg-teal-900 ring-2 ring-sun-400" />
      </div>

      <div className="on-light relative overflow-hidden rounded-[1.35rem] bg-white text-ink shadow-[0_24px_56px_-22px_rgb(4_23_28/0.7)]">
        <header className="relative flex items-center justify-between gap-2 bg-coral-500 px-4 pb-3 pt-4 text-white">
          <div>
            <p className="eyebrow flex items-center gap-1 text-[0.52rem] text-white/85">
              <CalendarDays className="size-3" aria-hidden="true" /> Events calendar
            </p>
            <h2 id="hero-calendar-title" className="mt-0.5 font-display text-[0.95rem] font-extrabold leading-tight">
              The Wildwoods season
            </h2>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => go(index - 1, -1)}
              aria-label="Previous event"
              className="grid size-7 place-items-center rounded-full bg-white/15 transition hover:bg-white hover:text-coral-600"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1, 1)}
              aria-label="Next event"
              className="grid size-7 place-items-center rounded-full bg-white/15 transition hover:bg-white hover:text-coral-600"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
          {/* Countdown to the next page while auto-advancing */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-coral-700/40">
            {auto && (
              <span
                key={index}
                className="block h-full origin-left bg-sun-400"
                style={{ animation: `calendar-tick ${INTERVAL}ms linear forwards` }}
              />
            )}
          </span>
        </header>

        <div
          ref={strip}
          role="group"
          aria-label="Events by month"
          className="scrollbar-none flex gap-0.5 overflow-x-auto border-b border-teal-500/10 px-2 py-2"
        >
          {months.map((m) => {
            const active = at >= m.first && at < m.first + m.size;
            return (
              <button
                key={`${m.tab}-${m.first}`}
                type="button"
                onClick={() => go(m.first, m.first >= at ? 1 : -1)}
                aria-current={active ? "true" : undefined}
                aria-label={m.size === 1 ? `${m.tab}: ${pages[m.first].title}` : `${m.tab}: ${m.size} events`}
                className={cn(
                  "relative shrink-0 rounded-full px-2 py-1 text-[0.6rem] font-bold uppercase tracking-wider transition-colors",
                  active ? "text-white" : "text-ink/55 hover:text-teal-600",
                )}
              >
                {active && (
                  <motion.span layoutId="calendar-month" className="absolute inset-0 rounded-full bg-teal-500" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className="relative">{m.tab}</span>
              </button>
            );
          })}
        </div>

        <div className="relative h-[118px] [perspective:900px]" aria-live={auto ? "off" : "polite"}>
          {/* Remounts once the visitor's date is known, so the dated pages appear without a flip. */}
          <AnimatePresence key={today ?? "server"} initial={false} custom={dir}>
            <motion.article
              key={current.key}
              custom={dir}
              variants={page}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ transformOrigin: "50% 0%" }}
              className="absolute inset-0 grid grid-cols-[58px_minmax(0,1fr)] gap-3 bg-white p-3.5 [backface-visibility:hidden]"
            >
              <div className="flex flex-col items-center gap-1.5 self-start">
                <div className="w-full overflow-hidden rounded-xl text-center shadow-[0_6px_16px_-10px_rgb(16_86_101/0.45)] ring-1 ring-teal-500/12">
                  <p className="bg-sun-500 py-0.5 text-[0.5rem] font-bold uppercase tracking-[0.08em] text-teal-700">{current.band}</p>
                  <p className={cn("display py-2 text-teal-600", current.big.length > 3 ? "text-[0.95rem]" : "text-[1.7rem]")}>
                    {current.big}
                  </p>
                </div>
                <SaveButton type={current.saveType} id={current.id} title={current.title} variant="mini" />
              </div>
              <div className="min-w-0">
                <h3 className="line-clamp-2 font-display text-sm font-bold leading-tight text-teal-600">{current.title}</h3>
                <p className="mt-0.5 flex items-center gap-1 text-[0.65rem] font-semibold text-ocean-600">
                  {current.meta.kind === "date" ? (
                    <CalendarDays className="size-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <MapPin className="size-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{current.meta.text}</span>
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-ink/65">{current.text}</p>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-teal-500/10 px-3.5 py-2">
          <p className="text-[0.62rem] leading-snug text-ink/55">{current.note}</p>
          <Link
            href={current.link.href}
            className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-ocean-600 transition-colors hover:text-coral-600"
          >
            {current.link.label} <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </aside>
  );
}
