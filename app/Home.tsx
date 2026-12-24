"use client";

import { useRef } from "react";
import { formats } from "../lib/client";

const stickers = [
  ["y2k-hero", "Night racing look"],
  ["y2k-mirror", "Mirror selfie"],
  ["y2k-menswear", "Garage menswear"],
  ["y2k-japan", "Tokyo street style"],
  ["y2k-flatlay", "Pink bed flat lay"],
  ["prod-racing", "Red racing jacket"],
] as const;

export default function Home({ upload, explore }: {
  upload: (files?: File[]) => void; explore: () => void; wardrobe: () => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  return <section className="osWindow heroWin">
    <header className="titlebar">
      <span>WearWise.exe</span>
      <span className="winBtns" aria-hidden="true"><i /><i /><i /></span>
    </header>
    <div className="heroDesk">
      <div className="heroCopy">
        <p className="pixel">WearWise OS · 2004</p>
        <h1>Saved it?<br /><em>Wear it!</em></h1>
        <p>Drop a saved outfit or a public Pinterest board, scan the pieces, then decide.</p>
        <div className="heroActions">
          <button className="bevel hot" onClick={() => picker.current?.click()}>Upload your inspo</button>
          <button className="bevel" onClick={() => upload()}>Find my look</button>
          <button className="bevel dark" aria-label="Explore an example" onClick={explore}>Try a sample look</button>
        </div>
        <p className="statusLine">Ready to find your next outfit.</p>
      </div>
      <div className="heroShots">
        {stickers.map(([file, label]) => <figure key={file} className="polaroid">
          <img src={`/y2k/${file}.webp`} alt={label} />
          <figcaption>{label}</figcaption>
        </figure>)}
      </div>
    </div>
    <input hidden ref={picker} type="file" multiple accept={formats} aria-label="Choose saved looks"
      onChange={e => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
  </section>;
}
