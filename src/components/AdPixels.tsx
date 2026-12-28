import Script from "next/script";

const META_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID;

const safeId = (id: string | undefined) => (id && /^[A-Za-z0-9-]+$/.test(id) ? id : null);

/** Loads Meta Pixel and Google Ads tags only when their IDs are configured. Base code sends PageView. */
export function AdPixels() {
  const meta = safeId(META_ID);
  const gads = safeId(GADS_ID);
  return (
    <>
      {meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${meta}');fbq('track','PageView');`}
        </Script>
      )}
      {gads && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gads}`} strategy="afterInteractive" />
          <Script id="gads" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${gads}');`}
          </Script>
        </>
      )}
    </>
  );
}
