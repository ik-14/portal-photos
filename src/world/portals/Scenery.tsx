import type { PlaceId } from "../../photos";
import Battersea from "./Battersea";
import Bridge from "./Bridge";
import Coast from "./Coast";
import Jazz from "./Jazz";

function Lantern({x, drop, size = 1}: {x: number; drop: number; size?: number}) {
  return <g transform={`translate(${x} -114)`}>
    <path fill="#392838" d={`M-1 0h2v${drop}h-2Z`}/>
    <g transform={`translate(0 ${drop}) scale(${size})`}>
      <g className="paper-lamp">
        <path fill="#4e1d2c" d="M-4 0h8v3h3v3h2v10H7v3H4v3h-8v-3h-3v-3h-2V6h2V3h3Z"/>
        <path fill="#d72037" d="M-4 3h8v1h2v3h2v8H6v3H4v1h-8v-1h-2v-3h-2V7h2V4h2Z"/>
        <path fill="#ff7045" d="M-4 4h6v2h2v9H2v3h-6v-3h-2V6h2Z"/>
        <path fill="#ffdf8e" d="M-3 6h3v9h-3zM-2 22h4v2h-4z"/>
        <path opacity=".58" fill="#922337" d="M-7 7H7v1H-7zM-8 11H8v1H-8zM-7 15H7v1H-7z"/>
        <path fill="#b02930" d="M-1 24h2v5h-2z"/>
      </g>
    </g>
  </g>;
}

function Club() {
  return <>
    <path fill="#321c29" d="M-64-116h34v3h-34zM-44-113h5v3h-5zM-39-110h4v3h-4zM-35-107h4v3h-4zM30-116h26v3H30zM38-113h5v3h-5zM34-110h4v3h-4zM31-107h3v3h-3z"/>
    <Lantern x={-55} drop={14}/><Lantern x={-40} drop={3} size={.6}/>
    <Lantern x={47} drop={5} size={.79}/>
    <Jazz/>
  </>;
}

function Headland() {
  return <>
    <Coast/>
    {[[-57,-99,1],[-39,-110,.62],[50,-77,.77]].map(([x,y,s]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <g className="sea-bird">
          <path fill="#3e5165" d="M-11-3h6v1h4v2h3v-2h4v-1h6v2H8v1H5v2H2v1h-4V2h-2V0h-3v-1h-4z"/>
          <path fill="#fffef1" d="M-8-4h4v1h3v2h3v-2h3v-1h4v2H6v1H4v2h-6v-2h-3v-1h-3z"/>
        </g>
      </g>)}
  </>;
}

const scenes = { battersea: Battersea, shard: Bridge, jazz: Club, sisters: Headland };

// Each photo occupies 64 × 120 local pixels. Let the artwork spill beyond the frame.
export default function Scenery({place}: {place: PlaceId}) {
  const Scene = scenes[place];
  return <svg aria-hidden="true" className="scenery" viewBox="-32 -120 64 120"
    preserveAspectRatio="none" shapeRendering="crispEdges"><Scene/></svg>;
}
