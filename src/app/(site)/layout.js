import "@/site/site.css";

export const metadata = {
  title: "FREQ — Digital / Creative",
  description:
    "FREQ brings digital services, creative production, a curated talent roster and a public creative universe together under one brand.",
};

export const viewport = { themeColor: "#07020d" };

export default function SiteLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
