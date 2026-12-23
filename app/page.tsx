import { catalog, sampleWardrobe } from "../lib/catalog";
import { makeSamples } from "../lib/samples";
import Studio from "./Studio";

export default function Page() {
  return <Studio products={catalog} samples={makeSamples(catalog)} seed={sampleWardrobe} />;
}
