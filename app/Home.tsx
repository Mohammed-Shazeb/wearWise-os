"use client";

import { useEffect, useRef, useState } from "react";
import { formats } from "../lib/client";

const board = [
  ["story-outfit", "Saved racing look", "m1"],
  ["mood-tokyo", "Tokyo streetwear", "m2"],
  ["mood-denim", "Vintage denim", "m3"],
  ["mood-bag", "Red leather bag", "m4"],
  ["mood-summer", "Summer outfit", "m5"],
  ["mood-tailor", "Relaxed tailoring", "m6"],
  ["mood-sneakers", "Color sneakers", "m7"],
  ["mood-jewelry", "Silver jewelry", "m8"],
  ["mood-racing", "Oversized racing jacket", "m9"],
  ["mood-street", "City street style", "m10"],
  ["mood-portrait", "Editorial portrait", "m11"],
  ["mood-korea", "Korean casual", "m12"],
] as const;

const pieces = [
  ["Red racing jacket", "/story/piece-red-jacket.webp", "jacket"],
  ["White tee", "/story/piece-tee.webp", "tee"],
  ["Relaxed denim", "/story/piece-denim.webp", "denim"],
  ["Black loafers", "/story/piece-loafers.webp", "loafers"],
] as const;

const finds = [
  ["Vintage racing jacket", "$68", "New", "Same red jacket shape and racing stripes", "/story/piece-red-jacket.webp", "jacket"],
  ["Secondhand leather jacket", "$32", "Thrift", "Same outer layer, different cloth", "/story/piece-leather.webp", "leather"],
  ["Relaxed blue denim", "$45", "New", "Same relaxed blue jean", "/story/piece-denim.webp", "denim"],
] as const;

const closet = [
  ["Owned tee", "/story/closet-tee.webp", true],
  ["Owned jeans", "/story/closet-jeans.webp", true],
  ["Owned loafers", "/story/closet-loafers.webp", true],
  ["Navy chore jacket", "/story/closet-jacket.webp", false],
  ["Charcoal trousers", "/story/closet-trousers.webp", false],
  ["Color sneakers", "/story/mood-sneakers.webp", false],
] as const;

const decisions = {
  BUY: { title: "Buy the racing jacket.", line: "Keep the jeans, tee and loafers you already own.", spend: 68, look: "/story/story-outfit.webp", jacket: "/story/piece-red-jacket.webp" },
  THRIFT: { title: "Thrift the jacket. Keep your jeans.", line: "You can recreate this look for $32.", spend: 32, look: "/story/story-recreate.webp", jacket: "/story/piece-leather.webp" },
  RECREATE: { title: "Wear the jacket you already have.", line: "The navy chore jacket is close enough for tonight.", spend: 0, look: "/story/mood-tokyo.webp", jacket: "/story/closet-jacket.webp" },
  SKIP: { title: "Skip this look.", line: "The saved photo can stay a photo.", spend: 0, look: "/story/story-outfit.webp", jacket: "/story/piece-red-jacket.webp" },
} as const;

export default function Home({ upload, explore, wardrobe }: {
  upload: (files?: File[]) => void; explore: () => void; wardrobe: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const compare = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(52);
  const [choice, setChoice] = useState<keyof typeof decisions>("THRIFT");
  const [saved, setSaved] = useState(false);
  const [picked, setPicked] = useState("story-outfit");
  const [garment, setGarment] = useState<"racing" | "leather">("racing");
  const [owned, setOwned] = useState(0);
  const spend = decisions[choice].spend;

  useEffect(() => {
    const node = root.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {};
    let cancelled = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(([g, t, l]) => {
      if (cancelled) return;
      const gsap = g.default;
      const ScrollTrigger = t.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new l.default({ duration: 1.05 });
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      lenis.on("scroll", ScrollTrigger.update);
      const ctx = gsap.context(() => {
        gsap.from(".hero h1 span", { y: 48, opacity: 0, stagger: 0.14, duration: 1, ease: "power3.out" });
        gsap.from(".moodPin", { opacity: 0, scale: 0.82, y: 30, stagger: 0.04, duration: 0.9, ease: "power3.out" });
        gsap.to(".moodPin:not(.chosen)", {
          x: 0, y: 80, scale: 0.4, opacity: 0, rotate: 0, ease: "none",
          scrollTrigger: { trigger: ".hero", start: "bottom 88%", end: "bottom 18%", scrub: true },
        });
        gsap.to(".moodPin.chosen", {
          scale: 1.18, rotate: 0, ease: "none",
          scrollTrigger: { trigger: ".hero", start: "bottom 88%", end: "bottom 18%", scrub: true },
        });
        const colors = [
          [".hero", "#fff8ef"],
          ["#inspiration", "#bfdfff"],
          ["#discover", "#f9e776"],
          ["#tryon", "#661f35"],
          ["#closet", "#d5e9ae"],
          ["#decision", "#d9c8ff"],
          ["#end", "#fff8ef"],
        ] as const;
        colors.forEach(([trigger, color]) => {
          ScrollTrigger.create({
            trigger, start: "top 70%",
            onEnter: () => gsap.to(node, { backgroundColor: color, duration: 0.6 }),
            onEnterBack: () => gsap.to(node, { backgroundColor: color, duration: 0.6 }),
          });
        });
        gsap.from(".pieceCard", { y: 36, opacity: 0, stagger: 0.08, scrollTrigger: { trigger: "#inspiration", start: "top 62%" } });
        gsap.from(".findCard", { x: 40, stagger: 0.1, scrollTrigger: { trigger: "#discover", start: "top 70%" } });
        ScrollTrigger.create({
          trigger: "#closet", start: "top 65%",
          onEnter: () => {
            [1, 2, 3].forEach((n, i) => setTimeout(() => setOwned(n), 280 * (i + 1)));
          },
        });
      }, node);
      const move = (event: PointerEvent) => {
        node.querySelectorAll<HTMLElement>(".moodPin").forEach((pin, i) => {
          const dx = (event.clientX / innerWidth - 0.5) * (i % 2 ? 14 : -12);
          const dy = (event.clientY / innerHeight - 0.5) * (i % 3 ? 10 : -8);
          pin.style.translate = `${dx}px ${dy}px`;
        });
        node.querySelectorAll<HTMLElement>(".magnet").forEach(btn => {
          const box = btn.getBoundingClientRect();
          const mx = event.clientX - (box.left + box.width / 2);
          const my = event.clientY - (box.top + box.height / 2);
          const near = Math.hypot(mx, my) < 90;
          btn.style.translate = near ? `${mx * 0.18}px ${my * 0.18}px` : "0 0";
        });
      };
      node.addEventListener("pointermove", move);
      stop = () => {
        node.removeEventListener("pointermove", move);
        ctx.revert();
        gsap.ticker.remove(raf);
        lenis.destroy();
        ScrollTrigger.getAll().forEach(item => item.kill());
      };
    });
    return () => { cancelled = true; stop(); };
  }, []);

  function drag(event: React.PointerEvent<HTMLButtonElement>) {
    const pin = event.currentTarget;
    const start = { x: event.clientX, y: event.clientY, left: pin.offsetLeft, top: pin.offsetTop };
    pin.setPointerCapture(event.pointerId);
    const move = (next: PointerEvent) => {
      pin.style.left = `${start.left + next.clientX - start.x}px`;
      pin.style.top = `${start.top + next.clientY - start.y}px`;
    };
    const up = () => { pin.removeEventListener("pointermove", move); pin.removeEventListener("pointerup", up); };
    pin.addEventListener("pointermove", move);
    pin.addEventListener("pointerup", up);
  }

  function slide(event: React.PointerEvent<HTMLDivElement>) {
    const box = compare.current?.getBoundingClientRect();
    if (!box) return;
    const next = Math.min(92, Math.max(8, ((event.clientX - box.left) / box.width) * 100));
    setSplit(next);
  }

  const after = garment === "racing" ? "/story/tryon-after.webp" : "/story/tryon-leather.webp";

  return <article className="story" ref={root}>
    <header className="storyNav">
      <a href="#top">WearWise</a>
      <nav>
        <a href="#inspiration">Inspiration</a>
        <a href="#discover">Discover</a>
        <a href="#tryon">Try-on</a>
        <button onClick={wardrobe}>Wardrobe</button>
        <button onClick={explore}>Open app</button>
      </nav>
      <div className="navActions">
        <button className="ink openApp" onClick={explore}>Open app</button>
        <button className="coral magnet" onClick={() => picker.current?.click()}>Find my look</button>
      </div>
    </header>

    <section className="hero" id="top">
      {board.map(([file, label, spot]) => (
        <button key={file} className={`moodPin ${spot} ${picked === file ? "chosen" : ""}`}
          aria-label={`Select ${label}`} aria-pressed={picked === file}
          onPointerDown={drag} onClick={() => setPicked(file)}>
          <img src={`/story/${file}.webp`} alt="" />
        </button>
      ))}
      <svg className="scribble" viewBox="0 0 220 120" aria-hidden="true">
        <ellipse cx="110" cy="58" rx="96" ry="42" />
      </svg>
      <svg className="arrow" viewBox="0 0 120 80" aria-hidden="true">
        <path d="M8 18 C40 8, 70 40, 108 52" />
        <path d="M92 40 L110 54 L88 62" />
      </svg>
      <div className="heroCopy">
        <p className="note">saved at 2:14</p>
        <h1><span>Saved it.</span><span><em>Now wear it.</em></span></h1>
        <p>Turn your saved outfits into something you can actually wear.</p>
        <div className="heroActions">
          <button className="coral magnet" onClick={() => picker.current?.click()}>Find my look</button>
          <button className="ink magnet" onClick={explore}>Explore an example</button>
        </div>
      </div>
      <input hidden ref={picker} type="file" multiple accept={formats} aria-label="Choose saved looks"
        onChange={e => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
    </section>

    <section className="chapter blue" id="inspiration">
      <div className="chapterCopy">
        <p className="chapterNo">01 · Inspiration</p>
        <h2>That outfit<br />you saved at <em>2 AM.</em></h2>
        <p className="lede">The cherry-red racing jacket stays with you for the rest of this story.</p>
        <button className="coral magnet" onClick={() => picker.current?.click()}>Upload your inspiration</button>
      </div>
      <figure className="outfitShot">
        <img src="/story/story-outfit.webp" alt="Generated sample: cherry-red racing jacket, white tee, blue denim, black loafers" />
        <span className="tag t1">Red racing jacket</span>
        <span className="tag t2">Relaxed denim</span>
        <span className="tag t3">Black loafers</span>
      </figure>
      <div className="pieceRow">
        {pieces.map(([name, src]) => (
          <figure className="pieceCard" key={name}><img src={src} alt="" /><figcaption>{name}</figcaption></figure>
        ))}
      </div>
    </section>

    <section className="chapter yellow" id="discover">
      <p className="chapterNo">02 · Discovery</p>
      <h2>Found it.<br /><em>Or something<br />even better.</em></h2>
      <p className="lede">Sample inventory. Prices and sources are demonstration data.</p>
      <div className="findRail">
        {finds.map(([name, price, source, why, src], i) => (
          <article className={`findCard f${i + 1}`} key={name}>
            <img src={src} alt="" />
            <p>{source} · sample</p>
            <h3>{name}</h3>
            <b>{price}</b>
            <small>{why}</small>
            <button className="ink" onClick={() => { setGarment(name.includes("leather") ? "leather" : "racing"); document.getElementById("tryon")?.scrollIntoView({ behavior: "smooth" }); }}>Try it on</button>
          </article>
        ))}
      </div>
    </section>

    <section className="chapter wine" id="tryon">
      <p className="chapterNo">03 · Try-on</p>
      <h2>Okay, but<br />how would it<br /><em>look on me?</em></h2>
      <p className="lede">Demonstration photographs, not a live Clothsy result. Drag the slider to compare.</p>
      <div className="compare" ref={compare} style={{ ["--split" as string]: `${split}%` }}
        onPointerDown={slide} onPointerMove={e => e.buttons && slide(e)}>
        <img src="/story/tryon-before.webp" alt="Original sample shopper photograph" />
        <img className="after" src={after} alt="AI-generated demonstration preview, not a live Clothsy result" />
        <span className="beforeTag">Original photograph</span>
        <span className="afterTag">AI-generated preview · demonstration</span>
        <i className="handle" style={{ left: `${split}%` }} />
        <input aria-label="Compare original and demonstration preview" type="range" min={8} max={92} value={split}
          onChange={e => setSplit(Number(e.target.value))} />
      </div>
      <div className="heroActions">
        <button className="coral magnet" onClick={explore}>Try it on me</button>
      </div>
      <div className="pieceRow">
        <button className={`pieceCard ${garment === "racing" ? "on" : ""}`} onClick={() => setGarment("racing")}>
          <img src="/story/piece-red-jacket.webp" alt="" /><span>Racing jacket</span>
        </button>
        <button className={`pieceCard ${garment === "leather" ? "on" : ""}`} onClick={() => setGarment("leather")}>
          <img src="/story/piece-leather.webp" alt="" /><span>Leather jacket</span>
        </button>
        {pieces.slice(1).map(([name, src]) => (
          <figure className="pieceCard" key={name}><img src={src} alt="" /><figcaption>{name}</figcaption></figure>
        ))}
      </div>
    </section>

    <section className="chapter green" id="closet">
      <p className="chapterNo">04 · Wardrobe</p>
      <h2>Wait.<br /><em>You already own that.</em></h2>
      <p className="lede">Sample wardrobe. Owned pieces replace catalog matches as the board fills in.</p>
      <div className="closetBoard">
        <div className="closetGrid">
          {closet.map(([name, src, match], i) => (
            <figure key={name} className={match && owned > i ? "matched" : ""}>
              <img src={src} alt="" />
              <figcaption>{name}{match ? " · match" : ""}</figcaption>
            </figure>
          ))}
        </div>
        <div className="spendCard">
          <p>Sample data</p>
          <p>Original outfit <b>$213</b></p>
          <p>Already owned <b>${owned === 0 ? 0 : owned === 1 ? 20 : owned === 2 ? 65 : 145}</b></p>
          <p>Remaining spend <b>${owned === 0 ? 213 : owned === 1 ? 193 : owned === 2 ? 148 : 68}</b></p>
          <div className="ownedMove" style={{ opacity: owned > 1 ? 1 : 0.35 }}>
            <img src="/story/closet-jeans.webp" alt="" />
            <span>Your jeans move into the outfit</span>
          </div>
          <button className="coral magnet" onClick={wardrobe}>Open my wardrobe</button>
        </div>
      </div>
    </section>

    <section className="chapter lilac" id="decision">
      <p className="chapterNo">05 · Decision</p>
      <h2>Buy it?<br />Thrift it?<br /><em>Or skip it?</em></h2>
      <div className="decisions">
        {(["BUY", "THRIFT", "RECREATE", "SKIP"] as const).map(item => (
          <button key={item} className={`d${item} ${choice === item ? "on" : ""}`} onClick={() => setChoice(item)}>{item}</button>
        ))}
      </div>
      <div className="verdictCard">
        <figure>
          <img src="/story/story-outfit.webp" alt="Original inspiration" />
          <figcaption>Inspiration</figcaption>
        </figure>
        <figure>
          <img src={decisions[choice].look} alt="Recreated sample outfit" />
          <figcaption>This decision</figcaption>
        </figure>
        <div className="shareCard">
          <p className="chapterNo">Stylist note · sample</p>
          <h3>{decisions[choice].title}</h3>
          <p>{decisions[choice].line}</p>
          <ul>
            <li>Matched jacket <img src={decisions[choice].jacket} alt="" /></li>
            <li>Owned jeans, tee, loafers</li>
            <li>Spend ${spend}</li>
          </ul>
          <button className="coral magnet" onClick={() => setSaved(true)}>{saved ? "Saved on this page" : "Save outfit"}</button>
        </div>
      </div>
    </section>

    <section className="finale" id="end">
      <div className="finaleBoard">
        {["story-outfit", "story-recreate", "tryon-after", "mood-copenhagen", "mood-portrait", "closet-jeans", "piece-red-jacket", "mood-street"].map(file => (
          <img key={file} src={`/story/${file}.webp`} alt="" />
        ))}
      </div>
      <h2>Your Pinterest board<br /><em>looks good on you.</em></h2>
      <button className="coral magnet" onClick={() => picker.current?.click()}>Create my first look</button>
    </section>
    <footer className="storyFoot">
      <b>WearWise</b>
      <p>Sample photography and sample prices. Live try-on needs consent and a real garment photo.</p>
      <button className="ink" onClick={explore}>Open app</button>
    </footer>
    <div className="mobileDock">
      <button className="coral" onClick={() => picker.current?.click()}>Find my look</button>
      <button className="ink" onClick={explore}>Open app</button>
    </div>
  </article>;
}
