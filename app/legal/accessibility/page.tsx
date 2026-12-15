import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <PageShell eyebrow="Legal" title="Accessibility Statement">
      <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-ink/75">
        <p>
          This site is designed to be usable by everyone. Navigation, menus, dialogs, filters and the photo viewer work
          with a keyboard; interactive elements show a visible focus ring; images carry descriptive alternative text; and
          animation is reduced automatically when your device asks for reduced motion. Background videos can be paused.
        </p>
        <p>
          The interactive map includes a list of places as a keyboard-friendly alternative, and the illustrated map can
          be explored area by area with the keyboard.
        </p>
      </div>
    </PageShell>
  );
}
