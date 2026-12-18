// The 1914 episode's devices (Laue: the diffraction of X-rays by crystals).  index.html?d=<key>; the first is the default.
// Order: the experiment first, then the three steps of the argument as the film takes them (grating, lattice, the zinc blende ring).
export const DEVICES = {
  apparatus: () => import("./apparatus.js"),
  grating: () => import("./grating.js"),
  lattice: () => import("./lattice.js"),
  zincblende: () => import("./zincblende.js"),
};
export const DEFAULT = "apparatus";
