import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { bundledPhotos, type Photo } from "../photos";
import type { Point } from "../world/map";
import Viewer from "../components/Viewer";
import Field from "./Field";
import NightBus from "./NightBus";
import "../index.css";
import "./ideas.css";

export default function Studies() {
  const [bus, setBus] = useState(location.hash === "#bus");
  const [photo, select] = useState<Photo>();
  const origin = useRef<Point>();
  const modal = useRef<HTMLDialogElement>(null);
  const open = !!photo;
  useEffect(() => {
    const switchStudy = () => { select(undefined); setBus(location.hash === "#bus"); };
    window.addEventListener("hashchange", switchStudy);
    return () => window.removeEventListener("hashchange", switchStudy);
  }, []);
  useEffect(() => {
    if (!open) return;
    const el = modal.current!;
    el.showModal();
    return () => el.close();
  }, [open]);
  const enter = (photo: Photo, from: Point) => { origin.current = from; select(photo); };
  return <main className="studies">
    <nav className="study-tabs">
      <a href="/">Portal Photos</a>
      <a href="#field" aria-current={!bus}>01&ensp;Open field</a>
      <a href="#bus" aria-current={bus}>02&ensp;Night bus</a>
      <a href="/">Map ↗</a>
    </nav>
    {bus ? <NightBus enter={enter} paused={open}/> : <Field enter={enter} paused={open}/>}
    {photo && <dialog ref={modal} aria-label={photo.title}
        onCancel={e => {e.preventDefault(); select(undefined);}}>
      <Viewer photos={bundledPhotos} origin={origin.current} photo={photo} fromBook={false}
        onSelect={select} onBack={() => select(undefined)} onVisit={() => false}/>
    </dialog>}
  </main>;
}
createRoot(document.getElementById("root")!).render(<Studies/>);
