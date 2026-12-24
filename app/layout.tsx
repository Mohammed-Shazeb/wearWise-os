import "@fontsource/pixelify-sans/latin-400.css";
import "@fontsource/silkscreen/latin-400.css";
import "@fontsource/bungee/latin-400.css";
import "./studio.css";
import "./board.css";
import "./fitting.css";
import "./os.css";
import "./responsive.css";

export const metadata = {
  title: "WearWise OS — Saved it? Wear it!",
  description: "A Y2K fashion desktop for saved looks, wardrobe matching and try-on.",
};
export const viewport = { viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
