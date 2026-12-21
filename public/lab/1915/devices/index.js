// 1915 lab (W. H. Bragg and W. L. Bragg): the devices, each loaded only when picked.  kit.js and spec.js are shared pieces, not devices.
export const DEVICES = {
  spectrometer: () => import("./spectrometer.js"),
  mica: () => import("./mica.js"),
  bulb: () => import("./bulb.js"),
  sound: () => import("./sound.js"),
};
export const DEFAULT = "spectrometer";
