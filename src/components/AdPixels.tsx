import Script from "next/script";
import { googleTagSnippet, metaPixelSnippet } from "@/domain/pixel-snippets";

const META_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID;

const safeId = (id: string | undefined) => (id && /^[A-Za-z0-9-]+$/.test(id) ? id : null);

/** Loads Meta Pixel and Google Ads tags only when their IDs are configured. Base code sends PageView. */
export function AdPixels() {
  const meta = safeId(META_ID);
  const gads = safeId(GADS_ID);
  return (
    <>
      {meta && <Script id="meta-pixel" strategy="afterInteractive">{metaPixelSnippet(meta)}</Script>}
      {gads && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gads}`} strategy="afterInteractive" />
          <Script id="gads" strategy="afterInteractive">{googleTagSnippet(gads)}</Script>
        </>
      )}
    </>
  );
}
