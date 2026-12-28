import type { Metadata } from "next";
import { Builder } from "@/components/builder/Builder";

export const metadata: Metadata = { title: "Create a challenge — LEVEL UP" };

export default function BuildPage() {
  return (
    <main>
      <Builder />
    </main>
  );
}
