import "@/likely/style.css";

export const metadata = {
  title: "FREQ — Digital / Creative",
  description:
    "FREQ brings digital services, creative production, a curated talent roster and a public creative universe together under one brand.",
};

export const viewport = { themeColor: "#000000" };

// marks the page as loading until the dice start (and unmarks it after 7 s if WebGL never does);
// ?rec seeds Math.random so a recorded take is the same every time
const BOOT = `if(/[?&]rec\\b/.test(location.search)){var __s=1;Math.random=function(){__s|=0;__s=__s+0x6D2B79F5|0;var t=Math.imul(__s^__s>>>15,1|__s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
document.documentElement.classList.add('loading');setTimeout(function(){if(!window.__diceBoot){var c=document.documentElement.classList;c.remove('loading');c.add('ready')}},7000);`;

export default function FrontLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
