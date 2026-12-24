"use client";

import { useEffect, useMemo, useState } from "react";
import type { Item } from "../lib/types";
import type { Look } from "../lib/workspace";
export type Theme = "bubble" | "aqua" | "cyber";
type Prefs = { theme: Theme; wallpaper: Theme; crt: boolean; cursor: boolean; boot: boolean };

const defaults: Prefs = { theme: "bubble", wallpaper: "bubble", crt: false, cursor: true, boot: true };
const walls = {
  bubble: "/y2k/wall-pink.webp",
  aqua: "/y2k/wall-aqua.webp",
  cyber: "/y2k/wall-cyber.webp",
};

function loadPrefs(): Prefs {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem("wearwise_os") || "{}") }; }
  catch { return defaults; }
}

export function useOs() {
  const [prefs, setPrefs] = useState<Prefs>(defaults);
  const [ready, setReady] = useState(false);
  const [booting, setBooting] = useState(false);
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<"settings" | "dna" | "about" | "help" | "wall" | null>(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const next = loadPrefs();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = localStorage.getItem("wearwise_boot") === "done";
    const id = window.setTimeout(() => {
      setPrefs(next);
      setBooting(next.boot && !reduce && !seen);
      setReady(true);
    }, 0);
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const clockId = setInterval(tick, 30000);
    return () => { clearTimeout(id); clearInterval(clockId); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("wearwise_os", JSON.stringify(prefs));
    document.body.dataset.theme = prefs.theme;
    document.body.dataset.crt = prefs.crt ? "on" : "off";
    document.body.dataset.cursor = prefs.cursor ? "on" : "off";
    document.body.style.backgroundImage = `url(${walls[prefs.wallpaper]})`;
  }, [prefs, ready]);

  useEffect(() => {
    if (!booting) return;
    const id = setTimeout(() => finishBoot(), 1600);
    return () => clearTimeout(id);
  }, [booting]);

  function finishBoot() {
    localStorage.setItem("wearwise_boot", "done");
    setBooting(false);
  }

  return { prefs, setPrefs, booting, finishBoot, menu, setMenu, panel, setPanel, clock };
}

export function PixelIcon({ name }: { name: string }) {
  return <span className={`pix pix-${name}`} aria-hidden="true" />;
}

export function BootScreen({ skip }: { skip: () => void }) {
  return <div className="boot" role="dialog" aria-label="WearWise OS startup">
    <p className="chromeLogo">WearWise</p>
    <p className="pixel">WearWise OS</p>
    <p>Fashion Intelligence System</p>
    <ul className="bootLog">
      <li>Initializing wardrobe...</li>
      <li>Loading style preferences...</li>
      <li>Connecting fitting room...</li>
    </ul>
    <div className="segbar" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /></div>
    <p className="pixel">Welcome back, fashion icon!</p>
    <button className="bevel" onClick={skip}>Skip</button>
  </div>;
}

export function Wiz({ mood, children }: { mood: "happy" | "thinking" | "excited" | "surprised" | "confident"; children: React.ReactNode }) {
  return <div className={`wiz wiz-${mood}`}>
    <div className="wizFace" aria-hidden="true"><b /><b /><i /></div>
    <div><p className="pixel">WIZ says:</p><div>{children}</div></div>
  </div>;
}

export function StyleDna({ looks, wardrobe, close }: { looks: Look[]; wardrobe: Item[]; close: () => void }) {
  const slots = looks.flatMap(look => look.slots);
  const colors = count(slots.map(slot => slot.colorFamily).concat(wardrobe.map(item => item.colorFamily)));
  const garments = count(slots.map(slot => slot.subtype === "unknown" ? slot.category : slot.subtype));
  const cuts = count(slots.map(slot => slot.silhouette));
  const patterns = count(slots.map(slot => slot.pattern));
  return <section className="osWindow dnaWindow" role="dialog" aria-label="StyleDNA.exe">
    <header className="titlebar"><span>StyleDNA.exe</span><button className="winBtn" onClick={close} aria-label="Close">x</button></header>
    <div className="windowBody">
      <p className="pixel">YOUR STYLE PROFILE</p>
      <DnaRow title="Favorite colors" rows={colors} />
      <DnaRow title="Most frequently saved garments" rows={garments} />
      <DnaRow title="Preferred silhouettes" rows={cuts} />
      <DnaRow title="Common patterns" rows={patterns} />
      <DnaRow title="Frequently worn pieces" rows={count(wardrobe.map(item => item.title))} />
      {!slots.length && !wardrobe.length && <p>Save a look or add wardrobe pieces to build this profile.</p>}
      <button className="bevel" onClick={() => window.print()}>Save profile</button>
    </div>
  </section>;
}

function count(values: string[]) {
  const map = new Map<string, number>();
  for (const value of values) if (value && value !== "unknown") map.set(value, (map.get(value) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
}

function DnaRow({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = rows[0]?.[1] ?? 1;
  return <div className="dnaRow"><b>{title}</b>{rows.map(([name, n]) =>
    <p key={name}><span>{name}</span><i style={{ width: `${Math.max(12, n / max * 100)}%` }} /><small>{n}</small></p>)}</div>;
}

export function DesktopChrome({
  os, icons, task, children,
}: {
  os: ReturnType<typeof useOs>;
  icons: { id: string; label: string; icon: string; open: () => void }[];
  task: string;
  children: React.ReactNode;
}) {
  const items = useMemo(() => [
    ["Home", () => os.setPanel(null)],
    ["Find My Look", icons.find(icon => icon.id === "find")?.open],
    ["My Wardrobe", icons.find(icon => icon.id === "closet")?.open],
    ["Virtual Fitting Room", icons.find(icon => icon.id === "fit")?.open],
    ["Saved Outfits", icons.find(icon => icon.id === "saved")?.open],
    ["Style Preferences", () => os.setPanel("dna")],
    ["Change Wallpaper", () => os.setPanel("wall")],
    ["About WearWise", () => os.setPanel("about")],
    ["Help", () => os.setPanel("help")],
  ] as const, [icons, os]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") os.setMenu(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [os]);

  if (os.booting) return <BootScreen skip={os.finishBoot} />;

  return <div className="desktop">
    <a className="skipWear" href="#wearwise-main">WearWise</a>
    <div className="iconCol">
      {icons.map(icon => <button key={icon.id} className="deskIcon" onClick={icon.open}>
        <PixelIcon name={icon.icon} /><span>{icon.label}</span>
      </button>)}
    </div>
    <div id="wearwise-main" className="deskStage">{children}</div>
    {os.menu && <div className="startMenu" role="menu">
      {items.map(([label, action]) => <button key={label} role="menuitem" onClick={() => { action?.(); os.setMenu(false); }}>{label}</button>)}
    </div>}
    {os.panel === "settings" && <section className="osWindow floatWin" role="dialog" aria-label="Settings">
      <header className="titlebar"><span>Settings.exe</span><button className="winBtn" aria-label="Close" onClick={() => os.setPanel(null)}>x</button></header>
      <div className="windowBody stack">
        <label>Theme<select value={os.prefs.theme} onChange={e => os.setPrefs({ ...os.prefs, theme: e.target.value as Theme, wallpaper: e.target.value as Theme })}>
          <option value="bubble">Bubblegum OS</option><option value="aqua">Aqua OS</option><option value="cyber">Cyber OS</option>
        </select></label>
        <label className="check"><input type="checkbox" checked={os.prefs.crt} onChange={e => os.setPrefs({ ...os.prefs, crt: e.target.checked })} /> CRT scanlines</label>
        <label className="check"><input type="checkbox" checked={os.prefs.cursor} onChange={e => os.setPrefs({ ...os.prefs, cursor: e.target.checked })} /> Custom cursor</label>
        <label className="check"><input type="checkbox" checked={os.prefs.boot} onChange={e => os.setPrefs({ ...os.prefs, boot: e.target.checked })} /> Play startup next visit</label>
      </div>
    </section>}
    {os.panel === "wall" && <section className="osWindow floatWin" role="dialog" aria-label="Wallpaper">
      <header className="titlebar"><span>Wallpaper.exe</span><button className="winBtn" aria-label="Close" onClick={() => os.setPanel(null)}>x</button></header>
      <div className="windowBody wallPick">
        {(["bubble", "aqua", "cyber"] as const).map(name => <button key={name} className="bevel wallThumb" onClick={() => os.setPrefs({ ...os.prefs, wallpaper: name })}>
          <img src={walls[name]} alt="" /><span>{name}</span>
        </button>)}
      </div>
    </section>}
    {os.panel === "about" && <section className="osWindow floatWin" role="dialog" aria-label="About WearWise">
      <header className="titlebar"><span>About WearWise</span><button className="winBtn" aria-label="Close" onClick={() => os.setPanel(null)}>x</button></header>
      <div className="windowBody"><p>WearWise OS is a fashion desktop for saving looks, matching clothes, checking a wardrobe and deciding whether to buy, thrift, recreate or skip.</p></div>
    </section>}
    {os.panel === "help" && <section className="osWindow floatWin" role="dialog" aria-label="Help">
      <header className="titlebar"><span>Help</span><button className="winBtn" aria-label="Close" onClick={() => os.setPanel(null)}>x</button></header>
      <div className="windowBody"><p>Upload a saved outfit, tag the garments, compare catalog and wardrobe pieces, then set a spending cap for a recommendation. Live try-on needs consent and a real garment photo.</p></div>
    </section>}
    <footer className="taskbar">
      <button className="startBtn" aria-expanded={os.menu} onClick={() => os.setMenu(!os.menu)}><PixelIcon name="heart" /> WearWise</button>
      <span className="taskChip">{task}</span>
      <div className="tray">
        <button className="bevel" onClick={() => os.setPanel("settings")}>Theme</button>
        <span className="pixel">{os.clock}</span>
      </div>
    </footer>
    {os.prefs.crt && <div className="crt" aria-hidden="true" />}
  </div>;
}
