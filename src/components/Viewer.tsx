import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import type { Photo, StampId } from "../photos";
import { gates, type Point } from "../world/map";
import { Pixel } from "./Pixel";
import { effect } from "../sound";

const Panorama = lazy(() => import("./Panorama"));

interface Props {
  origin?: Point;
  photos: Photo[];
  photo: Photo;
  fromBook: boolean;
  onBack: () => void;
  onSelect: (photo: Photo) => void;
  onVisit: (id: StampId) => boolean;
}

function Frame({ photo, onVisit }: Pick<Props, "photo" | "onVisit">) {
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [stamp, setStamp] = useState(false);

  function ready() {
    setPhase("ready");
    if (photo.place && photo.place !== "jazz" && onVisit(photo.place)) setStamp(true);
  }

  return <>
    <Suspense fallback={null}>
      <Panorama key={attempt} src={photo.src} flat={photo.flat} focus={photo.focus} verticalCoverage={photo.verticalCoverage}
        onReady={ready} onError={() => setPhase("error")}/>
    </Suspense>
    {phase !== "ready" && <div className="loading" role="status">
      <Pixel name="camera" size={60}/>
      {phase === "error" ? <>
        This photo couldn’t load.
        <button className="tile" onClick={() => {setAttempt(n => n + 1); setPhase("loading");}}>Retry</button>
      </> : "Opening the portal…"}
    </div>}
    {stamp && photo.place && photo.place !== "jazz" && <div className="stamp-award tile" role="status">
      <Pixel name={photo.place} size={34}/> Passport stamped!
    </div>}
  </>;
}

export default function Viewer({ origin, photos, photo, onBack, onSelect, onVisit, fromBook }: Props) {
  const group = photos.filter(p => photo.place === p.place && !!photo.personal === !!p.personal);
  const place = gates.find(g => g.id === photo.place);
  const index = group.indexOf(photo);
  function select(p: Photo) {
    if (photo === p) return;
    effect("page");
    onSelect(p);
  }
  function step(direction: number) {
    select(group[(index + direction + group.length) % group.length]);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "[" || e.key === "]") step(e.key === "[" ? -1 : 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const iris = origin ? origin.x + "px " + origin.y + "px" : "50% 50%";
  return <section className="viewer" style={{"--iris": iris} as CSSProperties}>
    <Frame key={photo.id} photo={photo} onVisit={onVisit}/>
    <div className="viewer-shade"/>
    <button className="tile back" onClick={onBack}><span aria-hidden="true">‹</span>{fromBook ? "Passport" : "Map"}</button>
    <div className="view-hints">Drag to look around · Scroll or pinch to zoom</div>
    <footer className="viewer-bar">
      <div className="view-title" aria-live="polite">
        <small>{place?.title ?? (photo.personal ? "My photos" : "Bonus views")}{group.length > 1 && <> &nbsp; {index+1} / {group.length}</>}</small>
        <h2>{photo.title}</h2>
      </div>
      {group.length > 1 && <div className="film">
        <button onClick={() => step(-1)} className="tile square" aria-label="Previous photo">‹</button>
        {group.map((p,i) => <button className="frame" aria-label={p.title} key={p.id}
          aria-pressed={p === photo} onClick={() => select(p)}>
          {p.personal ? i + 1 : <img alt="" src={p.thumb} style={{objectPosition: ((p.focus ?? 0.5) * 100) + "% center"}}/>}
        </button>)}
        <button onClick={() => step(1)} className="tile square" aria-label="Next photo">›</button>
      </div>}
    </footer>
  </section>;
}
