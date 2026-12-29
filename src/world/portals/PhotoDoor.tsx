import { stops } from "./stops";
import Scenery from "./Scenery";
import "./portals.css";

type Props = {
  stop: (typeof stops)[number];
  mapTitle?: string;
  near?: boolean;
  stamped?: boolean;
};

export function PhotoDoor({stop, mapTitle, near, stamped}: Props) {
  const {name, focus, photo} = stop;
  const title = mapTitle ?? name;
  return (
    <button type="button" className={"door" + (mapTitle ? " gateway" : "") + (near ? " near" : "")}
      data-place={photo.place} aria-label={mapTitle ? "Enter " + title : title}>
      <span className="negative">
        <img src={mapTitle ? photo.thumb : photo.src} draggable={false} alt="" style={{
          objectPosition: focus + "% center",
          transform: photo.verticalCoverage ? "scale(2.63)" : undefined,
        }}/>
      </span>
      {photo.place && <Scenery place={photo.place}/>}
      {stamped && <span aria-hidden="true" className="visited">✓</span>}
      <span className="caption">{title}</span>
    </button>
  );
}
