import { bundledPhotos, type Photo, type PlaceId } from "../../photos";
import type { Point } from "../map";

export const stops = [
  {name: "Battersea", id: "battersea1", focus: 86},
  {name: "London Bridge", id: "shard2", focus: 9},
  {name: "Jazz Club", id: "panorama", focus: 45},
  {name: "Seven Sisters", id: "sevensis5", focus: 65},
].map(s => ({...s, photo: bundledPhotos.find(p => p.id === s.id)!}));

export type Entrance = (photo: Photo, origin: Point) => void;

export function doorFor(id: PlaceId) {
  return stops.find(stop => stop.photo.place === id)!;
}
