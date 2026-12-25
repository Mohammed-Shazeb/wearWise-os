"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, CircleUserRound, GalleryHorizontalEnd, Plus, Trash2, Upload, X } from "lucide-react";
import { api, blank } from "../lib/client";
import { money } from "../lib/matching";
import { detectionSchema, type Access, type Item, type Slot } from "../lib/types";
import { describe, outfit, type Look } from "../lib/workspace";
import { Check, Dialog, Editor, Hanger, ImportForm } from "./Controls";
import Matches from "./Matches";
import Wardrobe from "./Wardrobe";
import { useLibrary } from "./useLibrary";
import Home from "./Home";
import { DesktopChrome, StyleDna, useOs } from "./Os";

type Props = { samples: Look[]; products: Item[]; seed: Item[] };
type Panel = "upload"|"wardrobe"|"session"|"edit"|"analyze"|"clear";
const locked = {configured:false,authorized:false,vision:false,clothsy:false};

function Canvas({ look, select }: { look: Look; select: (id:string) => void }) {
  const width = Math.min(1,look.aspect/0.8)*100;
  const height = Math.min(1,0.8/look.aspect)*100;
  return <div className="canvas">
    {look.image ? <div style={{width:`${width}%`,height:`${height}%`}}>
      <img alt={look.name} src={look.image}/>
      {look.slots.map(({id,box:[l,t,r,b]},i) => {
        const active = look.active === id;
        return <div key={id} className={`box ${active ? "active" : ""}`}
          style={{left:`${100*l}%`,top:`${100*t}%`,width:`${(r-l)*100}%`,height:`${(b-t)*100}%`}}>
          <button className="pin" aria-pressed={active} onClick={() => select(id)}
            aria-label={`Select ${describe(look.slots[i])}`}>{i+1}</button>
        </div>;
      })}
    </div> : <span role="status">Preparing image…</span>}
  </div>;
}

export default function Studio({ samples, products, seed }: Props) {
  const library = useLibrary();
  const [demo,setDemo] = useState(samples);
  const [sample,setSample] = useState(false);
  const [active,setActive] = useState("");
  const [closets,setClosets] = useState({demo:seed,personal:[] as Item[]});
  const [panel,setPanel] = useState<Panel>();
  const [uploads,setUploads] = useState<File[]>([]);
  const [access,setAccess] = useState<Access>(locked);
  const [notice,setNotice] = useState("");
  const [consent,setConsent] = useState(false);
  const [editing,setEditing] = useState<Slot>();
  const [authorizing,setAuthorizing] = useState(false);
  const [error,setError] = useState("");
  const os = useOs();
  const looks = sample ? demo : library.looks;
  const look = looks.find(l => l.id === active) ?? looks[0];
  const key = sample ? "demo" : "personal";
  const wardrobe = closets[key];
  const plan = look && outfit(look,products,wardrobe);
  const row = plan?.rows.find(r => r.slot.id === look.active) ?? plan?.rows[0];

  useEffect(() => {
    const controller = new AbortController();
    api<Access>("session",undefined,controller.signal).then(setAccess).catch(() => {});
    return () => controller.abort();
  },[]);
  useEffect(() => {
    function back() { setPanel(undefined); }
    window.addEventListener("popstate",back);
    return () => window.removeEventListener("popstate",back);
  },[]);
  function open(next: Panel) {
    if (!panel) history.pushState({...history.state,dialog:true},"",location.href);
    setPanel(next);
    setError("");
    setConsent(false);
  }
  function close() {
    setPanel(undefined);
    if (history.state?.dialog) history.back();
  }
  function mode(useSample: boolean) {
    setSample(useSample);
    setNotice("");
    setActive("");
  }
  function upload(files: File[] = []) {
    setUploads(files);
    open("upload");
  }
  function patch(change: Partial<Look>) {
    if (sample) setDemo(all => all.map(l => l.id === look.id ? {...l,...change} : l));
    else library.update(look.id,change);
  }
  function select(id: string) { patch({active:id}); }
  function edit(slot?: Slot) {
    setEditing(slot ?? {...blank(),id:crypto.randomUUID()});
    open("edit");
  }
  function finishEdit(remove = false) {
    if (!editing) return;
    const parsed = detectionSchema.safeParse(editing);
    if (!parsed.success && !remove) return setError("Check the details and the crop edges.");
    const exists = look.slots.some(s => s.id === editing.id);
    const slots = remove ? look.slots.filter(s => s.id !== editing.id)
      : exists ? look.slots.map(s => s.id === editing.id ? editing : s) : [...look.slots,editing];
    const choices = {...look.choices};
    delete choices[editing.id];
    patch({slots,choices,active:remove ? slots[0]?.id : editing.id,error:undefined});
    close();
  }
  function updateWardrobe(id:string,item?:Item) {
    const items = wardrobe.filter(i => i.id !== id);
    setClosets({...closets,[key]:item ? [...items,item] : items});
    for (const l of looks) {
      const choices = {...l.choices};
      for (const [slot,c] of Object.entries(choices)) if (c.owned === id) choices[slot] = {...c,owned:undefined};
      if (sample) setDemo(all => all.map(d => d.id === l.id ? {...d,choices} : d));
      else library.update(l.id,{choices});
    }
  }
  async function clear() {
    library.clear();
    setClosets({demo:[],personal:[]});
    setEditing(undefined);
    setDemo(samples);
    mode(false);
    setAccess({...access,authorized:false});
    close();
    setNotice("Session images and choices cleared.");
    try { await api("session",undefined,undefined,"DELETE"); }
    catch { setNotice("Local data cleared. Could not confirm sign-out. Clear site cookies to finish."); }
  }
  async function authorize(code:string) {
    setAuthorizing(true);
    try { setAccess(await api<Access>("session",{code})); close(); }
    catch (e) {setError((e as Error).message);}
    finally {setAuthorizing(false);}
  }
  const icons = [
    { id: "closet", label: "My Closet", icon: "closet", open: () => open("wardrobe") },
    { id: "find", label: "Find My Look", icon: "search", open: () => upload() },
    { id: "fit", label: "Fitting Room", icon: "mirror", open: () => mode(true) },
    { id: "inspo", label: "Inspiration", icon: "folder", open: () => upload() },
    { id: "saved", label: "Saved Looks", icon: "floppy", open: () => mode(true) },
    { id: "shop", label: "Shopping", icon: "bag", open: () => mode(true) },
    { id: "dna", label: "Style DNA", icon: "butterfly", open: () => os.setPanel("dna") },
    { id: "settings", label: "Settings", icon: "gear", open: () => os.setPanel("settings") },
  ];
  return <DesktopChrome os={os} icons={icons} task={look ? "StyleScanner.exe" : "WearWise.exe"}>
    {look && <header><nav className="bar" aria-label="Workspace">
      <button onClick={() => mode(!sample)} aria-label={sample ? "Personal looks" : "Sample looks"}>
        {sample ? <ArrowLeft/> : <GalleryHorizontalEnd/>}<span>{sample ? "Personal looks" : "Sample looks"}</span>
      </button>
      <div className="brand">Wear<em>Wise</em><sup>AI</sup></div>
      <div className="account">
        <button onClick={() => open("wardrobe")} aria-label="My wardrobe"><Hanger/><span>My wardrobe</span></button>
        <button className="icon" aria-label="Session" title={access.authorized ? "Private demo" : "Session"} onClick={() => open("session")}><CircleUserRound/></button>
      </div>
    </nav></header>}
    <main>
      {notice && <p className="notice" role="status">{notice}</p>}
      {!sample && library.notes.length > 0 && <div className="line notice" role="alert">
        <div>{library.notes.map((note,i) => <p key={i}>{note}</p>)}</div>
        <button className="icon" aria-label="Dismiss" onClick={() => library.setNotes([])}><X/></button>
      </div>}
      {!look ? <Home upload={upload} wardrobe={() => open("wardrobe")} explore={() => mode(true)} /> :
      <div className="osWindow scanWin"><header className="titlebar"><span>StyleScanner.exe</span></header><div className="board">
        <aside aria-label="Saved looks">
          <div className="rail">{looks.map(l => <button key={l.id} onClick={() => setActive(l.id)}
            aria-label={l.name} aria-pressed={l.id === look.id}>
            {l.image ? <img src={l.image} alt=""/> : "…"}
            {l.error && <span>!</span>}
          </button>)}</div>
          <button className="addLook" aria-label="Upload saved looks" title="Upload a look" onClick={() => upload()}><Plus/></button>
        </aside>
        <section className="inspiration">
          <Canvas look={look} select={select}/>
          <div role="status">
            {look.busy ? <p>{look.source}</p> : <>
              {look.error && <p>{look.error}</p>}
              {!look.slots.length && <p>Add a garment to start matching.</p>}
              {look.source && look.slots.length > 0 && !look.busy && <p className="engine">
                {look.source === "AgentRouter" ? "Detected by AgentRouter"
                  : look.source === "Groq" ? "Detected by Groq fallback"
                    : look.source.startsWith("Sample") ? "Sample markers · not a live detection"
                      : look.source === "Local upload" ? "Manual tagging"
                        : look.source}
              </p>}
            </>}
          </div>
          <div className="pieces">
            {look.slots.map((s,i) => <button key={s.id} onClick={() => select(s.id)} aria-pressed={s.id === row?.slot.id}>
              <span>{i+1}</span>{describe(s)}
            </button>)}
            {!look.busy && look.slots.length < 6 && <button className="icon" title="Add garment" onClick={() => edit()} aria-label="Add garment"><Plus/></button>}
          </div>
          <div className="caption">
            <h1>{look.name}</h1>
            <div className="mobileLooks">
              <label>{look.name}<ChevronDown/><select aria-label="Switch look" value={look.id} onChange={e => setActive(e.target.value)}>
                {looks.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select></label>
              <button className="icon" aria-label="Upload saved looks" onClick={() => upload()}><Upload/></button>
            </div>
            <small>{sample ? "Sample photograph" : "Personal · In memory"}</small>
            {!sample && <button aria-label="Remove look" className="icon" onClick={() => library.remove(look.id)}><Trash2/></button>}
          </div>
          {!sample && !look.busy && !look.slots.length && <>
            <button className="secondary" onClick={() => edit()}>Tag manually</button>
            {access.authorized && access.vision && <button className="text" onClick={() => open("analyze")}>{look.error ? "Retry analysis" : "Analyze with AI"}</button>}
          </>}
        </section>
        {row ? <Matches key={row.slot.id} look={look} row={row} wardrobe={wardrobe} access={access}
          used={new Set(plan.rows.flatMap(r => r.owned ? [r.owned.item.id] : []))}
          choose={choice => patch({choices:{...look.choices,[row.slot.id]:{...row.choice,...choice}}})}
          closet={() => open("wardrobe")} edit={() => edit(row.slot)}/> :
          <section className="matches empty"><Hanger/><h2>{look.busy ? look.source : "Find similar pieces"}</h2>
            <p>{look.busy ? "You can switch looks while we prepare this image." : "Tag a garment to compare it with the catalog and your wardrobe."}</p>
            {!look.busy && <button className="primary" onClick={() => edit()}><Plus/> Add garment</button>}
          </section>}
        {plan.rows.length > 0 && <div className="summary">
          <div><strong>{plan.missing.length ? "Still needed" : "Outfit complete"}</strong>
            {plan.missing.length > 0 && <small> {plan.missing.join(", ")}</small>}</div>
          <div><small>All new </small>{money(plan.original)}</div>
          <div><small>Selected spend </small><strong>{money(plan.spend)}</strong></div>
          <div className="savings">
            <small>Outfit savings</small>
            <p>Thrift picks {money(plan.thriftCents)} · Owned {plan.ownedCount} · Saved {money(plan.saved)}{plan.percent != null ? ` (${plan.percent}%)` : ""}</p>
          </div>
        </div>}
      </div></div>}
    </main>
    {os.panel === "dna" && <StyleDna looks={looks} wardrobe={wardrobe} close={() => os.setPanel(null)} />}
    {panel && <Dialog close={close} drawer={panel === "wardrobe"} title={{
      upload:"Import_Inspiration.exe",session:"Your session",clear:"Clear my data",wardrobe:"MyCloset.exe",
      edit:"Garment details",analyze:"Analyze this look",
    }[panel]}>
      {error && <p role="alert">{error}</p>}
      {panel === "upload" && <ImportForm initial={uploads} access={access} submit={(files,analyze) => {
        mode(false);setActive(library.add(files,analyze));close();
      }}/>}
      {panel === "wardrobe" && <Wardrobe items={wardrobe} access={access} queue={library.queue} sample={sample}
        suggestion={row?.slot} save={item => updateWardrobe(item.id,item)} remove={id => updateWardrobe(id)}
        reveal={sample && look?.id === "neutral" ? () => {
          const cream = wardrobe.find(i => i.id === "sweater-owned");
          const pants = wardrobe.find(i => i.id === "trousers-owned");
          if (!cream || !pants) return;
          patch({
            choices: {
              ...look.choices,
              [look.slots[0].id]: { ...look.choices[look.slots[0].id], owned: cream.id },
              [look.slots[1].id]: { ...look.choices[look.slots[1].id], owned: pants.id },
            },
            active: look.slots[0].id,
          });
          close();
        } : undefined}/>}
      {panel === "edit" && editing && <div className="stack">
        <Editor image={look.image} value={editing} update={v => setEditing({...v,id:editing.id})}/>
        <button className="primary" onClick={() => finishEdit()}>Save details</button>
        {look.slots.some(s => s.id === editing.id) && <button className="text" onClick={() => finishEdit(true)}>Remove garment</button>}
      </div>}
      {panel === "analyze" && <div className="stack">
        <Check value={consent} set={setConsent}>I have rights and consent from all adults shown, no minors appear, and I agree to share this photo with AgentRouter and, if needed, Groq.</Check>
        <button className="primary" disabled={!consent} onClick={() => {library.retry(look);close();}}>Analyze</button>
      </div>}
      {panel === "session" && <div className="stack">
        <p>Your images and wardrobe stay in memory until refresh. Analysis shares one photo with AgentRouter and possibly Groq. Try-on sends only the two confirmed photos to Clothsy.</p>
        {access.authorized ? <b>Private demo unlocked</b> : access.configured ?
          <form className="stack" onSubmit={e => {e.preventDefault();void authorize(String(new FormData(e.currentTarget).get("code")));}}>
            <label>Demo access code<input required type="password" name="code" autoComplete="current-password"/></label>
            <button className="primary" disabled={authorizing}>Unlock AI access</button>
          </form> : <p>Local mode. Set DEMO_ACCESS_CODE and SESSION_SECRET on the server to enable private access.</p>}
        {!access.vision && <small>Detection unavailable: configure AgentRouter or Groq.</small>}
        {!access.clothsy && <small>Try-on unavailable: configure CLOTHSY_API_KEY.</small>}
        <button className="secondary" onClick={() => open("clear")}>Clear my data</button>
      </div>}
      {panel === "clear" && <div className="stack"><p>Remove this tab’s photos, wardrobe, choices and previews, and sign out? This does not delete third-party records or cancel submitted jobs.</p>
        <button className="primary" onClick={clear}>Clear and sign out</button></div>}
    </Dialog>}
  </DesktopChrome>;
}
