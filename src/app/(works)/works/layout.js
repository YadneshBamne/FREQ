import "./globals.css";

export const metadata = {
  title: "FREQ — The ordinary, rearranged",
  description: "FREQ — ten curious artworks in a virtual exhibition. Explore the collection and try a demo auction.",
};

export const viewport = { themeColor: "#eeede7" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
