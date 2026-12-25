import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ImagePlus } from "lucide-react";
import { api, ApiError, formats, normalize } from "../lib/client";
import type { Access, Item } from "../lib/types";
import { Check, Dialog, Thumb } from "./Controls";

type Upload = { file: File; url: string };
type Job = { id: string; start: number; person?: string; garment?: string; handle?: string };
type Status = { status: "pending" | "success" | "failed"; resultUrl?: string };

function usePhoto() {
  const [value, set] = useState<Upload>();
  useEffect(() => () => { if (value) URL.revokeObjectURL(value.url); }, [value]);
  return {value,set};
}

function PhotoField({label,src,locked,pick,disabled}:{
  label:"Shopper"|"Garment"; src?:string; locked:boolean; pick:(file?:File)=>void; disabled:boolean;
}) {
  const hint = label === "Shopper" ? "Front-facing adult photo" : "Single garment photo";
  return <label className="photoField">
    <span className="photoFrame">
      {src ? <img alt={`${label} to send`} src={src}/> : <><ImagePlus/><span>{hint}</span></>}
      {!locked && <input type="file" aria-label={`${label} photo`} accept={formats} disabled={disabled}
        onChange={e => {pick(e.target.files?.[0]);e.target.value="";}}/>}
    </span>
    <span>{label}{!locked && <u>{src ? "Change" : "Choose"}</u>}</span>
  </label>;
}

async function upload(file: File, kind: string, signal: AbortSignal) {
  const data = new FormData();
  data.set("file", file);
  data.set("kind", kind);
  data.set("consent", "true");
  return (await api<{handle:string}>("images", data, signal)).handle;
}

export default function Fitting({ item, access }: { item: Item; access: Access }) {
  const [open,setOpen] = useState(false);
  const shopper = usePhoto(), garment = usePhoto();
  const [consent,setConsent] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [elapsed,setElapsed] = useState(0);
  const [result,setResult] = useState("");
  const [original,setOriginal] = useState(false);
  const [finished,setFinished] = useState(false);
  const [job,setJob] = useState<Job>();
  const [polling,setPolling] = useState(false);
  const flight = useRef<AbortController | null>(null);
  const retryAt = useRef(0);
  const visible = useRef(false);
  const [throttled,setThrottled] = useState(false);
  const available = access.clothsy && access.authorized;
  const product = garment.value?.url || (item.photo ? item.image : "");

  useEffect(() => () => flight.current?.abort(), []);
  useEffect(() => {
    if (!open) return;
    const back = () => {
      flight.current?.abort();
      flight.current = null;
      setBusy(false);
      setConsent(false);
      setPolling(false);
      setOpen(false);
    };
    window.addEventListener("popstate",back);
    return () => window.removeEventListener("popstate",back);
  },[open]);
  useEffect(() => {
    if (!throttled) return;
    const timer = setTimeout(() => setThrottled(false), Math.max(0,retryAt.current-Date.now()));
    return () => clearTimeout(timer);
  }, [throttled]);
  useEffect(() => {
    if (!open || !polling || !job?.handle) return;
    const controller = new AbortController();
    const {signal} = controller;
    let timer: ReturnType<typeof setTimeout>;
    const timeout = setTimeout(() => {
      controller.abort();
      setMessage("Paused after 90 seconds. Resume this job without another credit.");
      setPolling(false);
    },90000);
    const clock = setInterval(() => setElapsed(Date.now()-job.start),500);
    const poll = async () => {
      try {
        const status = await api<Status>("status",{handle:job.handle},signal);
        if (signal.aborted) return;
        if (status.status === "pending") {
          timer = setTimeout(poll,2500);
          return;
        }
        setFinished(true);
        setPolling(false);
        setElapsed(Date.now()-job.start);
        if (status.status === "success" && status.resultUrl) {
          setResult(status.resultUrl);
          setMessage("");
        } else setMessage("Preview failed. Try a brighter, front-facing photo and a single garment.");
      } catch (e) {
        if (signal.aborted) return;
        if (e instanceof ApiError && e.status === 429) {
          retryAt.current = Date.now()+e.delay;
          timer = setTimeout(poll,e.delay);
          return;
        }
        if (e instanceof ApiError && [400,403,404,410].includes(e.status)) setFinished(true);
        setMessage((e as Error).message);
        setPolling(false);
      }
    };
    timer = setTimeout(poll, Math.max(2500,retryAt.current-Date.now()));
    return () => {controller.abort();clearTimeout(timeout);clearInterval(clock);clearTimeout(timer);};
  },[open,polling,job]);

  function close() {
    flight.current?.abort();
    flight.current = null;
    setBusy(false);
    setConsent(false);
    setPolling(false);
    setOpen(false);
    if (history.state?.fitting) history.back();
  }
  function reset() {
    visible.current = false;
    setOriginal(false);
    setJob(undefined);setMessage("");setFinished(false);setResult("");setElapsed(0);setConsent(false);
  }
  async function pick(file: File | undefined, target: ReturnType<typeof usePhoto>) {
    if (!file || flight.current) return;
    const request = flight.current = new AbortController();
    reset();
    setBusy(true);
    target.set(undefined);
    try {
      const photo = await normalize(file);
      if (!request.signal.aborted) target.set({file:photo.file,url:URL.createObjectURL(photo.file)});
    } catch (e) { if (!request.signal.aborted) setMessage((e as Error).message); }
    finally { if (!request.signal.aborted) {flight.current=null; setBusy(false);} }
  }

  async function submit() {
    if (flight.current || !available || !consent || !shopper.value || !product || job?.handle || throttled) return;
    const request = flight.current = new AbortController();
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(60000)]);
    const generation: Job = job ? {...job} : { id:crypto.randomUUID(),start:Date.now() };
    setJob({...generation});
    setMessage("");
    setConsent(false);
    setBusy(true);
    try {
      generation.person ??= await upload(shopper.value.file,"person",signal);
      if (!signal.aborted) setJob({...generation});
      if (!generation.garment) {
        let file = garment.value?.file;
        if (!file) {
          const response = await fetch(product,{signal,cache:"no-store"});
          if (!response.ok) throw Error("Product photo unavailable.");
          const blob = await response.blob();
          file = (await normalize(new File([blob],"garment",{type:blob.type}))).file;
        }
        generation.garment = await upload(file,"garment",signal);
        if (!signal.aborted) setJob({...generation});
      }
      const {handle} = await api<{handle:string}>("tryons",{
        requestId:generation.id,person:generation.person,garment:generation.garment,
        consent:true,title:item.title.slice(0,120),
      },signal);
      if (!signal.aborted) { setJob({...generation,handle});setPolling(true); }
    } catch (e) {
      if (request.signal.aborted) return;
      if (e instanceof ApiError && e.status === 429) {setThrottled(true);retryAt.current=Date.now()+e.delay;}
      if (e instanceof ApiError && [400,403,410,422].includes(e.status)) setFinished(true);
      setMessage(signal.aborted ? "Request timed out. Retry the same generation." : (e as Error).message);
    } finally {
      if (!request.signal.aborted) {flight.current=null;setBusy(false);}
    }
  }

  const stage = busy ? !job ? "Preparing photos…" : !job.person ? "Sending shopper photo…" :
    !job.garment ? "Sending garment photo…" : "Starting the preview…" : polling ? "Generating preview…" : message;
  return <div className="fitting">
    <button className={available ? "primary" : "text"} onClick={() => {
      history.pushState({...history.state,fitting:true},"",location.href);
      setOriginal(false);
      setOpen(true);
    }}>
      {!available ? "Fitting room" : result ? "Reopen preview" : job ? "Reopen fitting room" : product ? "Try on selected" : "Try on with a product photo"}<ArrowUpRight/>
    </button>
    {!available && <small>{!access.clothsy ? "Live try-on needs a Clothsy key" : "Unlock AI access for try-on"}.</small>}
    {open && <Dialog wide title="Fitting room" close={close}>
      <div className="roomGrid">
        {result ? <figure className="preview">
          <img hidden={original} alt="AI-generated preview" src={result} referrerPolicy="no-referrer"
            onLoad={() => {
              if (job && !visible.current) {visible.current=true;setElapsed(Date.now()-job.start);}
            }}
            onError={() => setMessage("Preview unavailable. The temporary link may have expired.")}/>
          {original && <img alt="Original garment" src={product}/>}
          <figcaption>{original ? "Original garment" : "AI-generated preview · Clothsy AI"}</figcaption>
        </figure> : <div className="pair">
          <PhotoField label="Shopper" src={shopper.value?.url} locked={!!job} disabled={busy} pick={file => pick(file,shopper)}/>
          <PhotoField label="Garment" src={product} locked={!!job} disabled={busy} pick={file => pick(file,garment)}/>
        </div>}
        <div className="roomCopy stack">
          <div className="roomPiece">
            {!result && <Thumb item={item}/>}
            <div>
              <small>{item.source}{item.photo ? " · Photo-backed product" : " · Sample illustration"}</small>
              <h3>{item.title}</h3>
              {garment.value && <small>Attached garment photo replaces the catalog thumbnail for Clothsy.</small>}
              {!item.photo && !garment.value && <small>Catalog card title and illustration. Attach a real single-garment photo of this piece before generating — the look photo is not sent as the product.</small>}
            </div>
          </div>
          {result && <div className="tabs">
            <button aria-pressed={!original} onClick={() => setOriginal(false)}>AI preview</button>
            <button aria-pressed={original} onClick={() => setOriginal(true)}>Original garment</button>
          </div>}
          {stage && <div role="status" className={`stage ${busy || polling ? "working" : ""}`}>
            {stage}
            {polling && <small>{elapsed > 30000 ? "Still working. You can close this view and resume on the same piece." : "Waiting for Clothsy to finish the image."}</small>}
          </div>}
          {job && <small className="elapsed">Elapsed: {(elapsed/1000).toFixed(1)} s</small>}
          {finished ? <button className="secondary" onClick={reset}>Prepare new generation</button>
            : job?.handle ? !polling && <button className="primary" onClick={() => {setMessage("");setPolling(true);}}>Resume preview</button>
            : <>
              {!job && <p>Use a clear photo of yourself and one of the garment. Illustrations can’t be used for try-on.</p>}
              {!available && <p className="offline">Local preview only. {!access.clothsy ? "A Clothsy key is required to generate a try-on." : "Unlock AI access in Session before generating."}</p>}
              <Check value={consent} set={setConsent} disabled={busy || !available || !shopper.value || !product}>I’m an adult, have rights to both photos and the adult shopper’s consent to send them to Clothsy AI.</Check>
              <button className="primary" disabled={!consent || busy || throttled || !available} onClick={submit}>{job ? "Retry same generation" : "Generate preview · 1 credit"}</button>
            </>}
          <small>Style preview only, not a fit guarantee. Links last up to 24 hours.{!finished && " Closing pauses updates, not submitted jobs."}</small>
        </div>
      </div>
    </Dialog>}
  </div>;
}
