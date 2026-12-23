import type { AppProps } from "next/app";
import Head from "next/head";
import localFont from "next/font/local";
import "@/styles/base.css";
import "@/styles/nav.css";
import "@/styles/hero.css";
import "@/styles/work.css";
import "@/styles/services.css";
import "@/styles/testimonials.css";
import "@/styles/invite.css";
import "@/styles/footer.css";
import "@/styles/drawers.css";
import "@/styles/responsive.css";

const bodoni = localFont({
  src: "../fonts/bodoni-moda-latin-opsz-normal.woff2",
  weight: "400 900",
  display: "swap",
});
const cormorant = localFont({
  src: "../fonts/cormorant-garamond-latin-300-normal.woff2",
  weight: "300",
  display: "swap",
});
const montserrat = localFont({
  src: [
    { path: "../fonts/montserrat-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/montserrat-latin-500-normal.woff2", weight: "500" },
  ],
  display: "swap",
});

// The CSS reads --f-display / --f-serif / --f-sans; define them on :root so html and body can use them too.
const fontVars = `:root{--f-display:${bodoni.style.fontFamily};--f-serif:${cormorant.style.fontFamily};--f-sans:${montserrat.style.fontFamily};}`;

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#F5F1EE" />
        <link rel="icon" href="/images/brand/mono-charcoal.svg" />
      </Head>
      <style dangerouslySetInnerHTML={{ __html: fontVars }} />
      <Component {...pageProps} />
    </>
  );
}
