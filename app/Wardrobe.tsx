import { useEffect, useRef, useState } from "react";
import { Camera, Pencil, Plus, Trash2 } from "lucide-react";
import { blank, detect, full, normalize, type PhotoQueue } from "../lib/client";
import { detectionSchema, type Access, type Detection, type Item } from "../lib/types";
import { Editor, ImportForm, Thumb } from "./Controls";

async function cut(url: string, box: Detection["box"]) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const [l,t,r,b] = box;
  const canvas = document.createElement("canvas");
  const w = (r-l)*img.width, h = (b-t)*img.height;
  if (w < 1 || h < 1) throw Error("Choose a larger crop.");
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  canvas.getContext("2d")!.drawImage(img,l*img.width,t*img.height,w,h,0,0,canvas.width,canvas.height);
  return canvas.toDataURL("image/jpeg",0.9);
}

export default function Wardrobe({ items, save, remove, access, queue, suggestion, sample, reveal }: {
  items: Item[]; save: (item: Item) => void; remove: (id: string) => void;
  access: Access; queue: PhotoQueue; suggestion?: Detection; sample: boolean; reveal?: () => void;
}) {
  const [step,setStep] = useState<"list"|"photo"|"edit">("list");
  const [current,setCurrent] = useState<Item>();
  const [value,setValue] = useState(blank);
  const [options,setOptions] = useState<Detection[]>([]);
  const [image,setImage] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    const task = new AbortController();
    controller.current = task;
    return () => task.abort();
  }, []);
  useEffect(() => () => { if (image.startsWith("blob:")) URL.revokeObjectURL(image); }, [image]);

  function start(item?: Item) {
    setCurrent(item);
    setValue({...item ?? suggestion ?? blank(),box:full});
    setImage("");
    setOptions([]);
    setError("");
    setStep("edit");
  }

  async function read([file]: File[], analyze: boolean) {
    setBusy(true);
    setError("");
    const { signal } = controller.current!;
    try {
      const photo = await normalize(file);
      signal.throwIfAborted();
      start();
      setValue(blank());
      setImage(URL.createObjectURL(photo.file));
      if (analyze) {
        const { slots } = await queue.run(signal, () => detect(photo.file, signal));
        setOptions(slots);
        if (slots.length) setValue(slots[0]);
        else setError("No pieces detected. Enter details below.");
      }
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  async function commit() {
    const parsed = detectionSchema.safeParse(value);
    if (!parsed.success || value.category === "unknown") return setError("Check the crop and select a category.");
    setBusy(true);
    try {
      const picture = image ? await cut(image,value.box) : current?.image ?? "";
      controller.current!.signal.throwIfAborted();
      const name = [value.colorFamily,value.subtype === "unknown" ? value.category : value.subtype].filter(v => v !== "unknown").join(" ");
      save({...parsed.data, id:current?.id ?? crypto.randomUUID(), image:picture,
        title:name.charAt(0).toUpperCase()+name.slice(1), source:"owned", priceCents:0,
        rights:current?.rights ?? "Private wardrobe", photo:current?.photo ?? Boolean(image)});
      setImage("");
      setError("");
      setStep("list");
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  if (busy) return <p role="status">Processing your piece…</p>;
  return <div className="stack">
    {error && <p role="alert">{error}</p>}
    {step === "list" ? <>
      <p>{sample ? "Sample closet · separate from your personal wardrobe." : "Only in memory. Refresh to clear your pieces."}</p>
      {reveal && <button className="primary" onClick={reveal}>Use sample closet on Everyday neutrals</button>}
      {items.map(item => <div key={item.id} className="closetRow">
        <Thumb item={item}/><b>{item.title}</b>
        <button aria-label={`Edit ${item.title}`} className="icon" onClick={() => start(item)}><Pencil/></button>
        <button aria-label={`Remove ${item.title}`} className="icon" onClick={() => remove(item.id)}><Trash2/></button>
      </div>)}
      {!items.length && <small>No pieces yet. Add something you already wear.</small>}
      <button className="primary" onClick={() => start()}><Plus/> Add manually</button>
      <button className="secondary" onClick={() => setStep("photo")}><Camera/> Add from photo</button>
    </> : <>
      {step === "photo" ? <ImportForm wardrobe access={access} submit={read}/> : <>
        {options.length > 1 && <label>Choose one piece<select onChange={e => setValue(options[Number(e.target.value)])}>
          {options.map((o,i) => <option key={i} value={i}>{i+1}. {o.colorFamily} {o.subtype}</option>)}
        </select></label>}
        {!image && !current && suggestion && <p>Check these details against your own piece before saving.</p>}
        <Editor value={value} update={setValue} image={image}/>
        <button className="primary" onClick={commit}>Save to wardrobe</button>
      </>}
      <button className="text" onClick={() => {setStep("list");setError("");setImage("");}}>Back to wardrobe</button>
    </>}
  </div>;
}
