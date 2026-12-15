import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** "On this page" pills for long secondary pages. */
export function JumpNav({ items }: { items: { href: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="-mt-2 flex flex-wrap gap-2">
      {items.map((i) => (
        <a
          key={i.href}
          href={i.href}
          className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-teal-600 ring-1 ring-teal-500/15 transition-colors hover:bg-sun-500"
        >
          {i.label}
        </a>
      ))}
    </nav>
  );
}

/** A titled section of a secondary page. */
export function PageSection({
  id,
  title,
  intro,
  className,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("mt-20", className)}>
      <h2 id={`${id}-title`} className="display text-5xl text-teal-500 md:text-6xl">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/75">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, "")}`;

export function PhoneLink({ phone, label, className }: { phone: string; label?: string; className?: string }) {
  return (
    <a
      href={telHref(phone)}
      aria-label={label ? `Call ${label}, ${phone}` : undefined}
      className={cn("whitespace-nowrap font-semibold text-ocean-600 underline decoration-ocean-600/30 underline-offset-4 hover:decoration-current", className)}
    >
      {phone}
    </a>
  );
}
