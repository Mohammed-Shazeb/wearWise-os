import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource/instrument-serif/latin-italic.css";
import "@fontsource-variable/dm-sans/wght.css";
import "./studio.css";
import "./board.css";
import "./fitting.css";
import "./home.css";
import "./responsive.css";

export const metadata = {
  title: "WearWise — Saved it. Now wear it.",
  description: "Turn your saved outfits into something you can actually wear.",
};
export const viewport = { viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
