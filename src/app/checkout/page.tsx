import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { COOKIE } from "@/lib/cookies";
import { isPriceId } from "@/domain/pricing";

export const metadata: Metadata = { title: "Checkout — LEVEL UP", robots: { index: false } };

export default async function CheckoutPage() {
  const price = (await cookies()).get(COOKIE.price)?.value;
  return (
    <main>
      <CheckoutView priceId={isPriceId(price) ? price : "monthly_599"} />
    </main>
  );
}
