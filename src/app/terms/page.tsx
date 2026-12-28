import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { terms } from "@/messages/legal.en";

export const metadata: Metadata = { title: "Terms of Service — LEVEL UP" };

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
