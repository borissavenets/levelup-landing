import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { privacy } from "@/messages/legal.en";

export const metadata: Metadata = { title: "Privacy Policy — LEVEL UP" };

export default function PrivacyPage() {
  return <LegalPage doc={privacy} />;
}
