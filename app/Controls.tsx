import { useEffect, useId, useRef, useState } from "react";
import { Camera, ImagePlus, X } from "lucide-react";
import { boxSchema, categories, type Access, type Detection, type Item } from "../lib/types";
import { api, formats, full } from "../lib/client";

export function Hanger() {
  return <svg className="hanger" viewBox="0 0 32 26" width="24" height="22" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.5 6a3.5 3.5 0 1 1 5.1 3.12Q16 10 16 12L2.4 20Q.8 22 3.4 22h25.2q2.6 0 1-2L16 12"/>
  </svg>;
}

export function Dialog({ title, close, children, drawer, wide }: {
  title: string; close: () => void; children: React.ReactNode; drawer?: boolean; wide?:boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = useId();
  useEffect(() => {
    const modal = ref.current!;
    const opener = document.activeElement;
    modal.showModal();
    return () => {
      modal.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({preventScroll:true});
    };
  }, []);
  return <dialog className={wide ? "room" : drawer ? "drawer" : ""} ref={ref} aria-labelledby={label}
    onCancel={event => { event.preventDefault(); close(); }}>
    <div className="line dialogTitle"><h2 id={label}>{title}</h2>
      <button className="icon" onClick={close} aria-label="Close"><X /></button>
    </div>
    {children}
  </dialog>;
}

export function Thumb({ item }: { item: Item }) {
  return <span className="thumb">{item.image ? <img alt="" src={item.image}/> : <Hanger />}</span>;
}

export function Crop({ image, box, aspect }: { image: string; box: Detection["box"]; aspect: number }) {
  const [l,t,r,b] = box;
  return <svg className="crop" aria-label="Inspiration crop" role="img"
    viewBox={`${l*aspect} ${t} ${(r-l)*aspect} ${b-t}`}>
    <image href={image} width={aspect} height="1" preserveAspectRatio="none" />
  </svg>;
}

export function Editor({ value, update, image }: {
  value: Detection; update: (g: Detection) => void; image?: string;
}) {
  const valid = boxSchema.safeParse(value.box).success;
  const [l,t,r,b] = value.box;
  return <>
    {image && <div className="cropEditor">
      <div className="fit"><img alt="Adjust the crop" src={image}/>
        {valid && <span className="outline" style={{left:`${l*100}%`,top:`${t*100}%`,width:`${(r-l)*100}%`,height:`${(b-t)*100}%`}}/>}
      </div>
      <div className="fields">{["Left","Top","Right","Bottom"].map((name,index) =>
        <label key={name}>{name} %
          <input type="number" required min={0} max={100} step="any" value={Number((100*value.box[index]).toFixed(3))}
            onChange={e => {
              const box = [...value.box] as Detection["box"];
              box[index] = Number(e.target.value)/100;
              update({...value, box});
            }} />
        </label>)}
        <button type="button" className="text" onClick={() => update({...value,box:full})}>Full image</button>
      </div>
    </div>}
    {!valid && <p role="alert">The right and bottom edges must follow the left and top.</p>}
    <div className="fields">
      <label>Category<select value={value.category} onChange={e => update({...value, category: e.target.value as Detection["category"]})}>
        {categories.map(c => <option key={c}>{c}</option>)}
      </select></label>
      {([["subtype","Type","sweater"],["colorFamily","Color","cream"],["pattern","Pattern","ribbed"],
        ["silhouette","Cut","regular"],["material","Material","wool"]] as const).map(([key,title,hint]) =>
        <label key={key}>{title}
          <input placeholder={`e.g. ${hint}`} maxLength={60} value={value[key] === "unknown" ? "" : value[key]}
            onChange={e => update({...value,[key]:e.target.value || "unknown"})}
            onBlur={() => update({...value,[key]:value[key].trim() || "unknown"})}/>
        </label>)}
    </div>
    <small>Leave uncertain details blank. Matching needs a category and two known details.</small>
  </>;
}

export function Check({ value, set, children, disabled }: {
  value: boolean; set: (checked: boolean) => void; children: React.ReactNode; disabled?: boolean;
}) {
  return <label className="check"><input type="checkbox" disabled={disabled} checked={value}
    onChange={e => set(e.target.checked)}/>{children}</label>;
}

export function ImportForm({ access, submit, wardrobe = false, initial = [] }: {
  access: Access; submit: (files: File[], analyze: boolean) => void; wardrobe?: boolean; initial?: File[];
}) {
  const [files,setFiles] = useState<File[]>(initial);
  const [board,setBoard] = useState("");
  const [rights,setRights] = useState(false);
  const [analyze,setAnalyze] = useState(false);
  const [drag,setDrag] = useState(false);
  const [busy,setBusy] = useState(false);
  const [problem,setProblem] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const limit = wardrobe ? 1 : 12;
  const choose = (f: FileList | null) => {
    setFiles(Array.from(f ?? []));
    setBoard("");
    setRights(false);
    setAnalyze(false);
    setProblem("");
  };
  const drop = (transfer: DataTransfer) => {
    const link = transfer.getData("text/uri-list") || transfer.getData("text/plain");
    if (!wardrobe && !transfer.files.length && link.trim()) {
      setFiles([]);
      setBoard(link.trim());
      setRights(false);
      setAnalyze(false);
      setProblem("");
      return;
    }
    choose(transfer.files);
  };
  async function load() {
    setBusy(true);
    setProblem("");
    try {
      let batch = files;
      if (!batch.length) {
        const result = await api<{ pins: { name: string; type: string; data: string }[]; note?: string }>("board", {
          url: board.trim(), consent: true,
        });
        batch = result.pins.map(pin => {
          const bytes = Uint8Array.from(atob(pin.data), char => char.charCodeAt(0));
          return new File([bytes], pin.name, { type: pin.type });
        });
        if (!batch.length) throw Error("No pin photos were found on that board.");
      }
      submit(batch, analyze);
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const ready = rights && !busy && (files.length ? files.length <= limit : Boolean(board.trim()));
  return <div className="stack">
    <div className={`drop ${drag ? "over" : ""}`} onDragOver={e => {e.preventDefault();setDrag(true);}}
      onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); drop(e.dataTransfer); }}>
      <ImagePlus size={32}/>
      <b>{files.length === 1 ? files[0].name : files.length ? `${files.length} selected` : wardrobe ? "One garment photo" : "Drop your favorite looks here!"}</b>
      <small>{wardrobe ? "JPEG, PNG or WebP · 10 MB each" : "Drop pin photos, or paste a public Pinterest board link below."}</small>
      <div className="actions">
        <button className="secondary" onClick={() => picker.current?.click()}>{files.length ? "Change selection" : "Choose from gallery"}</button>
        {wardrobe && <button className="secondary" onClick={() => camera.current?.click()}><Camera/> Camera</button>}
      </div>
      <input hidden ref={picker} type="file" aria-label="Gallery files" accept={formats} multiple={!wardrobe} onChange={e => choose(e.target.files)}/>
      <input hidden ref={camera} type="file" aria-label="Camera photo" accept={formats} capture="environment" onChange={e => choose(e.target.files)}/>
    </div>
    {!wardrobe && <label className="boardLink">Pinterest board link
      <input value={board} onChange={e => { setBoard(e.target.value); setFiles([]); setProblem(""); }}
        placeholder="https://www.pinterest.com/name/board/" autoComplete="off" spellCheck={false}/>
    </label>}
    {problem && <p role="alert">{problem}</p>}
    {files.length > limit && <p role="alert">Choose at most {limit} {wardrobe ? "photo" : "photos"}.</p>}
    <small>{wardrobe ? "Garment-only flat lays work best. Refreshing clears your images." : "Public boards only. WearWise reads the latest pins, up to 12, then matches each tagged piece."}</small>
    <Check value={rights} set={setRights}>I have image rights and consent from every person shown. No minors appear.</Check>
    {access.authorized && access.vision
      ? <Check value={analyze} set={setAnalyze}>Analyze with AgentRouter. Groq may receive the photo if the first analysis fails.</Check>
      : <small>{!access.vision ? "AI analysis needs a server vision key." : "Unlock AI access for detection."} You can tag locally without sharing photos.</small>}
    <button className="primary" disabled={!ready} onClick={() => void load()}>
      {busy ? "Reading board…" : analyze ? "Import & analyze" : board.trim() && !files.length ? "Import board" : "Import locally"}
    </button>
  </div>;
}
