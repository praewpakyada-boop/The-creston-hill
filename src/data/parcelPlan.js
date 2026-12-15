// Plot labels and label positions transcribed from the supplied illustrative plan.
// Positions locate labels in the image. They do not define legal boundaries.
const plot = (id, x, y) => ({ id, x, y });

export const PARCEL_ZONES = [
  { key: "a", label: "A", colour: "#f0ed86", plots: [
    plot("A1", 1145, 919), plot("A2", 1134, 871), plot("A3", 1115, 818),
    plot("A4", 1085, 765), plot("A5", 1059, 716), plot("A6", 1043, 658),
    plot("A7", 1028, 601), plot("A8", 993, 548),
  ] },
  { key: "b", label: "B", colour: "#91d6e8", plots: [
    plot("B1", 945, 370), plot("B2", 903, 325), plot("B3", 877, 279),
    plot("B4", 857, 231), plot("B5", 842, 170),
  ] },
  { key: "c", label: "C", colour: "#e9a9c9", plots: [
    plot("C1", 1036, 420), plot("C2", 1070, 458), plot("C3", 1105, 496),
    plot("C4", 1150, 549), plot("C5", 1200, 600),
  ] },
  { key: "d", label: "D", colour: "#b8d8a9", plots: [
    plot("D1", 1218, 744), plot("D2", 1300, 751), plot("D3", 1373, 791),
    plot("D4", 1378, 868), plot("D5", 1380, 940), plot("D6", 1299, 936),
    plot("D7", 1275, 863),
  ] },
  { key: "e1", label: "E-1", colour: "#eab24b", plots: [
    plot("E1-1", 805, 536), plot("E1-2", 830, 596), plot("E1-3", 842, 650),
    plot("E1-4", 850, 712), plot("E1-5", 834, 775), plot("E1-6", 803, 822),
  ] },
  { key: "e2", label: "E-2", colour: "#f0dc69", plots: [
    plot("E2-1", 724, 750), plot("E2-2", 744, 689),
    plot("E2-3", 738, 631), plot("E2-4", 721, 565),
  ] },
  { key: "f", label: "F", colour: "#f3dce4", plots: [
    plot("F1", 617, 584), plot("F2", 621, 647), plot("F3", 619, 700),
    plot("F4", 614, 759), plot("F5", 653, 829), plot("F6", 708, 894),
    plot("F7", 643, 918),
  ] },
  { key: "g", label: "G", colour: "#c78be5", plots: [
    plot("G1-1", 720, 194), plot("G1-2", 737, 250), plot("G1-3", 740, 326),
    plot("G1-4", 755, 381), plot("G1-5", 775, 439),
    plot("G2-1", 684, 448), plot("G2-2", 670, 391), plot("G2-3", 656, 330),
    plot("G2-4", 640, 269), plot("G2-5", 636, 199),
    plot("G3-1", 530, 232), plot("G3-2", 540, 291), plot("G3-3", 550, 349),
    plot("G3-4", 562, 407), plot("G3-5", 586, 475),
  ] },
];
