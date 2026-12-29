import { useEffect, useRef, useState, type ReactNode } from "react";
import { useCatalog, type Photo } from "./catalog";
import type { StampId } from "./photos";
import { Pixel } from "./components/Pixel";
import { Passport } from "./components/Passport";
import Viewer from "./components/Viewer";
import { effect, setSound } from "./sound";
import { stampGates, type Gate, type Point } from "./world/map";
import { doorFor } from "./world/portals/stops";
import World from "./world/World";

const STORAGE_KEY = "portal-photos.stamps.v1";
type Panel = "passport" | "help" | "postcard";
function readStamps() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (Array.isArray(data)) return stampGates.map(g => g.id).filter(id => data.includes(id));
  } catch { /* Storage is optional. */ }
  return [];
}

function Overlay({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog aria-label={title} ref={modal} onCancel={e => {e.preventDefault(); close();}}
    onClick={e => {if (e.target === modal.current) close();}}>{children}</dialog>;
}

function App() {
  const catalog = useCatalog();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [stamps, setStamps] = useState<StampId[]>(readStamps);
  const [sound, toggleSound] = useState(false);
  const postcardDue = useRef(false);
  const origin = useRef<Point>();
  const paused = !!(panel || photo);

  function visit(id: StampId) {
    if (stamps.includes(id)) return false;
    const earned = [...stamps, id];
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(earned)); } catch { /* Keep in memory. */ }
    setStamps(earned);
    effect("stamp");
    if (earned.length === stampGates.length) postcardDue.current = true;
    return true;
  }

  function close() {
    effect("page");
    if (photo) {
      setPhoto(null);
      if (postcardDue.current) {
        postcardDue.current = false;
        setPanel("postcard");
      }
    } else setPanel(null);
  }
  function openPanel(name: Panel) {
    effect(name === "help" ? "gull" : "page");
    setPanel(name);
  }
  function enter(gate: Gate, point: Point) {
    origin.current = point;
    const first = doorFor(gate.id).photo;
    if (first) {
      effect("portal");
      setPhoto(first);
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      const name = e.key.toLowerCase() === "p" ? "passport" : e.key === "?" ? "help" : null;
      if (name && !photo && (!panel || panel === name)) {
        if (panel) setPanel(null);
        else openPanel(name);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [photo, panel]);

  return <>
    <main aria-label="Portal Photos">
      <World paused={paused} stamps={stamps} onEnter={enter} onWalk={() => effect("walk")} onGull={() => openPanel("help")}/>
      <h1 className="logo"><Pixel name="camera" size={34}/> Portal Photos</h1>
      <nav className="tools" aria-label="Game controls">
        <button className="passport" onClick={() => openPanel("passport")} title="Passport (P)" aria-label={'Passport, ' + stamps.length + ' of 3 stamps'}>
          <Pixel name="passport" size={30}/><b>{stamps.length}/3</b>
        </button>
        <button className="help" onClick={() => openPanel("help")} title="How to play" aria-label="How to play">?</button>
      </nav>
    </main>
    {panel && <Overlay key={panel} title={panel} close={close}>
      {panel === "passport" ? <Passport {...catalog} stamps={stamps} onClose={close}
        onPostcard={() => openPanel("postcard")} onOpen={p => { effect("portal"); setPhoto(p); }}/>
      : panel === "help" ? <section className="guide sheet">
        <header><h2><Pixel name="gull" size={43}/>How to play</h2>
          <button className="tile square close" aria-label="Close guide" onClick={close}>×</button>
        </header>
        <p><strong>Explore the map</strong>Tap the ground or walk with WASD or the arrow keys. Brush the grass with your pointer. Tap your character to try on shades.</p>
        <p><strong>Visit a portal</strong>Tap a photo or its scenery, or press Enter nearby. Drag to look around. Pinch or scroll to zoom. Use Escape to return.</p>
        <p><strong>Collect three stamps</strong>Visit Battersea, the Shard and Seven Sisters to earn a postcard. Press P to browse every photo or add your own.</p>
        <div className="guide-actions">
        <button className="link audio" aria-label={sound ? "Mute sound effects" : "Enable sound effects"}
          aria-pressed={sound} onClick={e => {
            toggleSound(!sound); setSound(!sound);
            if (e.detail) e.currentTarget.blur();
          }}>
          <Pixel name={sound ? "sound" : "muted"} size={22}/>{sound ? "Sound on" : "Sound off"}
        </button>
          <button className="tile primary" onClick={close}>Back to map</button>
        </div>
      </section> : <section className="postcard sheet">
        <header><h2><Pixel name="mail" size={39}/>A postcard for you!</h2>
          <button className="tile square close" aria-label="Close postcard" onClick={close}>×</button></header>
        <img alt="From city to sea. A smiling photographer and gull at the cliffs at sunset." src="/art/postcard.png"/>
        <a className="tile primary" href="/art/postcard.png" download="From city to sea.png">Save postcard</a>
      </section>}
    </Overlay>}
    {photo && <Overlay title={photo.title} close={close}>
      <Viewer origin={panel ? undefined : origin.current} photos={catalog.photos} photo={photo} fromBook={panel === "passport"} onSelect={setPhoto} onVisit={visit} onBack={close}/>
    </Overlay>}
  </>;
}
export default App;
