export const families = {
  fresh: "Świeża",
  floral: "Kwiatowa",
  woody: "Drzewna",
  amber: "Ambrowa",
  citrus: "Cytrusowa",
  aquatic: "Wodna",
  gourmand: "Gourmand",
  spicy: "Korzenna",
} as const;

export const occasions = {
  everyday: "Na co dzień",
  work: "Do pracy",
  evening: "Na wieczór",
  outdoors: "Na ciepłe dni",
  date: "Na randkę",
  celebration: "Na uroczystość",
  active: "Na trening",
  cold: "Na chłodne dni",
} as const;

export const concentrations = {
  edt: "Woda toaletowa (EDT)",
  edp: "Woda perfumowana (EDP)",
  edc: "Woda kolońska (EDC)",
  parfum: "Ekstrakt perfum (Parfum)",
} as const;

export type DemoPerfume = {
  slug: string;
  name: string;
  family: keyof typeof families;
  occasions: (keyof typeof occasions)[];
  concentration: keyof typeof concentrations;
  description: string;
  notes: { opening: string; heart: string; base: string };
};

export type PerfumePreview = Omit<DemoPerfume, "notes"> & {
  notes: { name: string; phase: "OPENING" | "HEART" | "BASE" | null }[];
  notesComplete: boolean;
};
