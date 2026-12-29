import { useRef, useState } from "react";
import { type Photo, type PlaceId, type useCatalog } from "../catalog";
import { stampGates } from "../world/map";
import { Pixel } from "./Pixel";

type Props = ReturnType<typeof useCatalog> & {
  stamps: PlaceId[];
  onOpen: (photo: Photo) => void;
  onClose: () => void;
  onPostcard: () => void;
};

export function Passport({ photos, stamps, onOpen, onClose, onPostcard, online, addPhoto }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useRef(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<PlaceId | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  function pick(send: boolean) {
    upload.current = send;
    input.current?.click();
  }

  async function openFile(file: File) {
    setBusy(true);
    setError("");
    try {
      const photo = await addPhoto(file, upload.current);
      if (input.current) {
        setFilter(null);
        setAdding(false);
        onOpen(photo);
        requestAnimationFrame(() => grid.current?.scrollTo(0, grid.current.scrollHeight));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Try another image.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="book sheet">
    <header>
      <h2><Pixel name="passport" size={38}/>Passport</h2>
      <button className="tile square close" aria-label="Close passport" onClick={onClose}>×</button>
    </header>
    <div className="progress">
      <span>{stamps.length} of 3 stamps</span>
      {stamps.length === 3
        ? <button className="link" onClick={onPostcard}><Pixel name="mail" size={22}/> Your postcard</button>
        : <span>Visit all three for a postcard!</span>}
    </div>
    <div className="stamps">
      {stampGates.map(g => {
        const visited = stamps.includes(g.id);
        return <button key={g.id} aria-pressed={filter === g.id} aria-label={g.title + (visited ? ", stamped" : ", unvisited")}
          onClick={() => { setFilter(filter === g.id ? null : g.id); grid.current?.scrollTo(0,0); }}
          className={visited ? "stamped" : ""}>
          <span className={'seal ' + g.id}><Pixel name={g.id} size={38}/></span>
          {g.title}
        </button>;
      })}
    </div>
    <div className="book-tools">
      <h3>{filter ? stampGates.find(g => g.id === filter)?.title : "All photos"}</h3>
      {filter && <button className="link" onClick={() => setFilter(null)}>Show all</button>}
      <button className="link add" aria-expanded={adding} onClick={() => setAdding(!adding)}>
        {adding ? "Cancel" : "+ Add photo"}
      </button>
    </div>
    <input ref={input} hidden type="file" accept="image/jpeg,image/webp,image/png" onChange={event => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) void openFile(file);
    }}/>
    {adding && <div className="importer">
      <p>Open a JPEG, WebP or PNG in this tab. It stays on your device.
        {online && " Uploading instead saves a copy on the server (up to 10 MB)."}</p>
      <div className="import-actions">
        <button disabled={busy} className="tile small" onClick={() => pick(false)}>Open in tab</button>
        {online && <button disabled={busy} className="link" onClick={() => pick(true)}>Upload to server</button>}
      </div>
      {busy && <p role="status">Opening photo…</p>}
      {error && <p role="alert">{error}</p>}
    </div>}
    <div className="photo-grid" ref={grid}>
      {photos.filter(p => !filter || p.place === filter).map(p =>
        <button key={p.id} className="print" onClick={() => onOpen(p)}>
          <span className="print-image"><img src={p.thumb} alt="" loading="lazy"
            style={{objectPosition: ((p.focus ?? 0.5) * 100) + "% center", transform: p.verticalCoverage ? "scale(2.8)" : undefined}}/></span>
          <span>{p.title}</span>
        </button>)}
    </div>
  </section>;
}
