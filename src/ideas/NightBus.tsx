import { useState } from "react";
import { type Entrance, stops } from "../world/portals/stops";
import seat from "./seat.svg";

export default function NightBus({enter, paused}: {enter: Entrance; paused: boolean}) {
  const [stop, change] = useState(2);
  const {name, photo, focus} = stops[stop];
  return <div className={"bus-study"+(paused?" paused":"")}>
    <div className="ceiling">
      <div className="destination" aria-live="polite"><b>N°{stop+1}</b> {name}</div>
    </div>
    <button className="window" aria-label={"Enter "+name} onClick={e => {
      const box = e.currentTarget.getBoundingClientRect();
      enter(photo, {x: box.x+box.width*.5, y: box.y+box.height*.5});
    }}>
      <span key={name}>
        <img src={photo.src} draggable={false} style={{objectPosition:focus+"% center",
          height: photo.verticalCoverage ? "265%" : "104%"}} alt=""/>
      </span>
    </button>
    <div className="sill"/>
    <div className="pole near-side"/>
    <div className="pole far-side">
      <button className="stop" aria-label={"Get off at "+name} onClick={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        enter(photo,{x:rect.left+rect.width/2, y:rect.top+rect.height/2});
      }}>STOP</button>
    </div>
    <img className="seat left" src={seat} alt=""/>
    <img className="seat right" src={seat} alt=""/>
    <div className="route">
      <button onClick={()=>change((stop+stops.length-1)%stops.length)} aria-label="Previous stop">←</button>
      {stops.map(({name},i) => <button key={name} aria-label={name} aria-pressed={i===stop} onClick={()=>change(i)}>
        <i/>{name}
      </button>)}
      <button onClick={()=>change((stop+1)%stops.length)} aria-label="Next stop">→</button>
    </div>
  </div>;
}
