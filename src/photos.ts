export type StampId = "battersea" | "shard" | "sisters";
export type PlaceId = StampId | "jazz";

export type Photo = {
  id: string;
  title: string;
  place: PlaceId | null;
  src: string;
  thumb: string;
  /** Starting position along the horizontal pan, from the left edge (0) to the right (1). */
  focus?: number;
  /** Usable fraction of a spherical photo's height, centered on the equator. */
  verticalCoverage?: number;
  flat?: boolean;
  personal?: boolean;
};

function view(id: string, title: string, place: PlaceId | null, focus = 0.5): Photo {
  return {
    id,
    title,
    place,
    focus,
    src: `/views/${id}.webp`,
    thumb: `/views/thumbs/${id}.webp`,
  };
}

// The initial view for each door is selected in world/portals/stops.ts.
// Keep this list available in the static build, even without the Express API.
export const bundledPhotos: Photo[] = [
  view("battersea1", "By the Power Station", "battersea", 0.94),
  view("battersea2", "Across the Street", "battersea", 0.36),
  view("shard2", "Above London Bridge", "shard", 0.03),
  view("shard1", "A Corner Office", "shard", 0),
  view("sevensis4", "Chalk and Sea", "sisters", 0.59),
  view("sevensis5", "Pebble Beach", "sisters", 0.72),
  view("sevensis3", "The Cliff Path", "sisters", 0.34),
  view("sevensis1", "A Bend in the River", "sisters", 0.36),
  view("sevensis2", "Walking the Downs", "sisters", 0.72),
  view("Firefly", "Last Light on the Moor", null),
  // The club panorama has blurred fill at the poles. Its sharp band is 1632 / 4096 high.
  { ...view("panorama", "Jazz Club, London", "jazz"), verticalCoverage: 0.395 },
];
