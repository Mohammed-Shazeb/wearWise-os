import { useEffect, useRef, useState } from "react";
import { detect, normalize, PhotoQueue, type Photo } from "../lib/client";
import type { Look } from "../lib/workspace";

type Entry = { controller: AbortController; photo?: Photo; url?: string };

function discard(entry: Entry) {
  entry.controller.abort();
  if (entry.url) URL.revokeObjectURL(entry.url);
}

export function useLibrary() {
  const [looks,setLooks] = useState<Look[]>([]);
  const [notes,setNotes] = useState<string[]>([]);
  const [queue] = useState(() => new PhotoQueue());
  const files = useRef(new Map<string,Entry>());
  useEffect(() => {
    const entries = files.current;
    return () => { entries.forEach(discard); entries.clear(); };
  },[]);

  function clear() {
    files.current.forEach(discard);
    files.current.clear();
    setLooks([]);
    setNotes([]);
  }
  function remove(id: string) {
    const entry = files.current.get(id);
    if (entry) discard(entry);
    files.current.delete(id);
    setLooks(all => all.filter(l => l.id !== id));
  }
  function update(id: string, patch: Partial<Look>) {
    setLooks(all => all.map(l => l.id === id ? {...l,...patch} : l));
  }
  async function processPhoto(look: Look, entry: Entry, analyze: boolean, original?: File) {
    const {signal} = entry.controller;
    const {id} = look;
    try {
      await queue.run(signal,async () => {
        if (original) {
          const photo = await normalize(original);
          signal.throwIfAborted();
          if ([...files.current.values()].some(e => e.photo?.hash === photo.hash)) throw Error("Duplicate skipped.");
          entry.photo = photo;
          entry.url = URL.createObjectURL(photo.file);
          update(id,{image:entry.url,aspect:photo.aspect,source:analyze ? "Analyzing…" : "Local upload",busy:analyze});
        }
        if (analyze && entry.photo) {
          const {slots,provider} = await detect(entry.photo.file,signal);
          signal.throwIfAborted();
          update(id,{slots,active:slots[0]?.id,source:provider || "Manual tagging",busy:false,choices:{},
            error:slots.length ? undefined : "No visible garments detected."});
        }
      });
    } catch (e) {
      if (signal.aborted) return;
      if (entry.url) update(id,{error:(e as Error).message,busy:false,source:"Local upload"});
      else {
        setNotes(all => [...all,`${look.name}: ${(e as Error).message}`]);
        remove(id);
      }
    }
  }
  function add(batch: File[], analyze: boolean) {
    const added: Look[] = batch.map(file => ({id:crypto.randomUUID(),name:file.name,image:"",aspect:0.8,slots:[],
      source:"Preparing…",choices:{},busy:true}));
    setNotes([]);
    setLooks(all => [...all,...added]);
    added.forEach((look,index) => {
      const entry = {controller:new AbortController()};
      files.current.set(look.id,entry);
      void processPhoto(look,entry,analyze,batch[index]);
    });
    return added[0].id;
  }
  function retry(look: Look) {
    const entry = files.current.get(look.id);
    if (!entry || look.busy) return;
    update(look.id,{busy:true,error:undefined,source:"Analyzing…"});
    void processPhoto(look,entry,true);
  }
  return {looks,queue,notes,setNotes,remove,update,add,clear,retry};
}
