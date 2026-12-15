import "@/home/styles/tokens.css";
import "@/home/styles/global.css";

export const metadata = {
  title: "FREQ — Digital / Creative",
  description:
    "FREQ brings digital services, creative production, a curated talent roster and a public creative universe together under one brand.",
};

export const viewport = { themeColor: "#000000" };

export default function HomeLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="https://assets.uberdesigner.ai/melune/fonts/Involve-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
