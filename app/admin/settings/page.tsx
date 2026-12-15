import type { Metadata } from "next";
import { SettingsPage } from "@/components/admin/pages/SettingsPage";
import { envStatus } from "@/lib/admin/envVars";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  // Read on the server; only set / not set reaches the page.
  return <SettingsPage envSet={envStatus()} />;
}
