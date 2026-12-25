import { useState } from "react";
import { ArrowRight, Check as Tick, ChevronDown, Pencil, Plus } from "lucide-react";
import { decideItem, money, rankMatches, type Match } from "../lib/matching";
import { describe, type Choice, type Look, type outfit } from "../lib/workspace";
import type { Access, Item, Slot } from "../lib/types";
import { Check, Crop, Hanger, Thumb } from "./Controls";
import Fitting from "./Fitting";
import { Wiz } from "./Os";

type Row = ReturnType<typeof outfit>["rows"][number];

function reason(slot:Slot, {item,score}:Match) {
  if (score < 70) return "Weak match";
  const details = (["colorFamily","pattern","silhouette","subtype"] as const)
    .filter(k => item[k] !== "unknown" && item[k].toLowerCase() === slot[k].toLowerCase())
    .map(k => k === "silhouette" ? `${item[k]} cut` : item[k]);
  return details.length ? `Same ${details.slice(0,2).join(" & ")}` : "Similar style";
}

function Product({slot,match,selected,pick,expanded,illustration}:{
  slot:Slot; match:Match; selected:boolean; pick:()=>void; expanded?:boolean; illustration?:Item;
}) {
  const {item,score,comparable} = match;
  const owned = item.source === "owned";
  const disabled = owned && score < 80;
  return <button className="product" disabled={disabled} aria-pressed={selected} onClick={pick}>
    <span className="source">{item.source}</span>
    <Thumb item={illustration ?? item}/>
    {selected && <span className="picked"><Tick/></span>}
    <span className="price">{money(owned ? 0 : item.priceCents)}</span>
    <b>{item.title}</b>
    <small>{expanded ? match.reason : reason(slot,match)}</small>
    {expanded && <small>{score}/100 points · {comparable}/4 compared</small>}
    {owned && <span className="use">{disabled ? "Not close enough" : selected ? "Undo" : "Use mine"}</span>}
    {illustration && <small>Illustration</small>}
    {!owned && (item.photo ? <small>Photo-backed · try-on ready</small> : <small>Illustration · attach a garment photo</small>)}
  </button>;
}

function explain(d:ReturnType<typeof decideItem>, match?:Match) {
  if (!match || d.action === "Skip") return d.evidence;
  if (d.action === "Recreate") {
    return `Your ${match.item.title.replace(/^My /,"").toLowerCase()} matches ${match.score === 100 ? "all four details" : "the key details"} of the original. No purchase needed.`;
  }
  const other = d.alternative;
  if (match.score !== 100) return d.evidence;
  const gap = other?.item.priceCents == null ? 0 : other.item.priceCents - d.spendCents;
  const benefit = gap > 0 ? ` and costs ${money(gap)} less than the ${other?.item.source === "new" ? "new" : "alternative"} option` : "";
  return `The ${match.item.title.toLowerCase()} matches all four details${benefit}.`;
}

export default function Matches({look,row,wardrobe,used,choose,access,edit,closet}:{
  look:Look; row:Row; wardrobe:Item[]; used:Set<string>; choose:(choice:Choice)=>void;
  access:Access; edit:()=>void; closet:()=>void;
}) {
  const {slot,choice,owned,product,offers} = row;
  const [filter,setFilter] = useState("all");
  const [more,setMore] = useState(false);
  const shown = offers.filter(m => filter === "all" || m.item.source === filter).slice(0,6);
  const best = offers.filter(m => m === (product?.item.source === m.item.source
    ? product : offers.find(other => other.item.source === m.item.source)));
  const substitute = owned ?? rankMatches(slot,wardrobe).find(m => m.comparable >= 2 && !used.has(m.item.id));
  const illustration = substitute && !substitute.item.image
    ? rankMatches(substitute.item,offers.map(m => m.item)).find(m => !m.item.photo && m.score === 100)?.item : undefined;
  const cap = choice.cap && /^\d{1,8}(\.\d{1,2})?$/.test(choice.cap) ? Math.round(Number(choice.cap)*100) : undefined;
  const decision = choice.noLimit || cap !== undefined
    ? decideItem(slot,offers,owned,choice.noLimit ? null : cap!,!choice.newOnly) : null;
  const recommendation = offers.find(m => m.item.id === decision?.selectedId);
  const selected = product ?? recommendation ?? offers[0];
  const pick = (match:Match) => choose({
    product:product === match && !owned ? undefined : match.item.id,owned:undefined,
  });
  const details = [slot.pattern,slot.silhouette,slot.material].filter(v => v !== "unknown");
  return <section className="matches" aria-label="Matches">
    <div className="pieceName">
      <div>
        {look.source !== "Sample illustration" && <small>{look.source}</small>}
        <h2>{describe(slot)}</h2>
        {details.length > 0 && <p>{details.join(" · ")}</p>}
      </div>
      <button className="text" aria-label="Edit piece" onClick={edit}><Pencil/> Edit</button>
    </div>
    <div className="comparison">
      <div className="products">
        {best.map(m => <Product key={m.item.id} slot={slot} match={m} selected={product === m && !owned} pick={() => pick(m)}/>)}
        {!best.length && <div className="noOffer">
          <p>{slot.category === "unknown" ? "Choose a category to find matches." : "No comparable pieces. Add or correct the garment details."}</p>
          <button className="text" onClick={edit}>Edit details <ArrowRight/></button>
        </div>}
      </div>
      <div className="closet">
        {substitute ? <Product slot={slot} match={substitute} illustration={illustration} selected={!!owned}
          pick={() => choose({owned:owned ? undefined : substitute.item.id})}/>
        : <button className="addPiece" aria-label="Add piece" onClick={closet}>
          <span className="source">Owned</span>
          <span className="thumb"><Hanger/></span>
          <b><Plus/> Add piece</b><small>Compare your own</small>
        </button>}
      </div>
    </div>
    <div className="compareTools">
      <small>Sample inventory &amp; prices</small>
      {offers.length > 0 && <button className="text" aria-expanded={more} onClick={() => setMore(!more)}>
        {more ? "Close catalog" : "View all matches"} <ChevronDown/>
      </button>}
    </div>
    {more && <div className="catalog">
      <div className="line">
        <div className="tabs">{["all","new","thrift"].map(f =>
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div>
        <small>Rule-based matches</small>
      </div>
      <div className="gallery">{shown.map(m => <Product key={m.item.id} slot={slot} match={m} expanded
        selected={product === m && !owned} pick={() => {pick(m);setMore(false);}}/>)}</div>
      {!shown.length && <p>No results. Choose All or edit the piece.</p>}
    </div>}
    <div className="budget">
      <label className="cap">Item cap ($)<input inputMode="decimal" placeholder="Amount" value={choice.cap ?? ""}
        onChange={e => choose({cap:e.target.value,noLimit:false})}/></label>
      <Check value={!!choice.noLimit} set={noLimit => choose({noLimit,cap:""})}>No limit</Check>
      <Check value={!!choice.newOnly} set={newOnly => choose({newOnly})}>Exclude thrift</Check>
    </div>
    <section className="verdict" aria-live="polite">
      <Wiz mood={decision?.action === "Skip" ? "surprised" : decision?.action === "Recreate" ? "happy" : decision ? "confident" : "thinking"}>
        {decision ? `${decision.action} is the current recommendation from your cap and matches.` : "Set a spending cap or choose No limit and I will compare the options."}
      </Wiz>
      {decision ? <>
        <h2>{decision.action} <span>· {money(decision.spendCents)}</span></h2>
        <p>{explain(decision,owned ?? recommendation)} {decision.action !== "Recreate" && decision.nextStep}</p>
        {recommendation && !owned && product !== recommendation && <button className="text"
          onClick={() => choose({product:recommendation.item.id})}>Use this recommendation <ArrowRight/></button>}
      </> : <p>{choice.cap ? "Enter a valid USD amount with up to two decimal places." : "Set a spending cap or choose No limit for a recommendation."}</p>}
      {owned && <div className="substitution">
        <figure><Crop image={look.image} box={slot.box} aspect={look.aspect}/><figcaption>Original</figcaption></figure>
        <figure><Thumb item={illustration ?? owned.item}/><figcaption>Yours{!owned.item.photo && (illustration || owned.item.image ? " · Illustration" : " · No photo")}</figcaption></figure>
      </div>}
    </section>
    {selected && !owned && <>
      {selected.item.listingUrl && <a href={selected.item.listingUrl} target="_blank" rel="noreferrer">View listing</a>}
      <p className="tryonHint">{selected.item.photo
        ? "Photo-backed product · ready for Clothsy AI try-on after consent."
        : "Sample illustration · attach a real single-garment photo before generating."}</p>
      <Fitting key={selected.item.id} item={selected.item} access={access}/>
    </>}
  </section>;
}
