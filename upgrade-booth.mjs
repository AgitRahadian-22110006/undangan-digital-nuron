// Pakai: node upgrade-booth.mjs src/Photobooth.jsx
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
if (!file) throw new Error("Tulis lokasi Photobooth.jsx");
const asli = readFileSync(file, "utf8");
let s = asli.replace(/\r\n/g, "\n");

const at = (a) => { const i = s.indexOf(a); if (i < 0) throw new Error("Tidak ketemu: " + a); return i; };
const swap = (a, b) => { at(a); s = s.split(a).join(b); };
const cut = (a, b) => { s = s.slice(0, at(a)) + s.slice(at(b)); };

cut("// kotak foto:", "// [nama, filter");
cut("// isi kotak penuh", "async function upload");
swap('from "./lib/boothClient";', 'from "./lib/boothClient";\nimport { LAYOUTS, THEMES, FRAMES, compose, cover, shapeD } from "./lib/boothFrames";');
swap("const [timer, setTimer] = useState(0);", "const [timer, setTimer] = useState(0);\n  const [frame, setFrame] = useState(1);");
swap("const [, , slotW, slotH] =", "const [, , slotW, slotH, shape] =");
swap('FILTERS[0], 0.25)).toDataURL("image/jpeg", 0.8));', 'FILTERS[0], 0.35, FRAMES[frame])).toDataURL("image/jpeg", 0.85));\n        if (stop) return;\n        setPreviews([...list]);');
swap("}, [view, theme]);", "}, [view, theme, frame]);");
swap("FILTERS[filter]).then(toBlob)", "FILTERS[filter], 1, FRAMES[frame]).then(toBlob)");
swap("}, [shots, layout, theme, filter]);", "}, [shots, layout, theme, filter, frame]);");

// pratinjau kamera mengikuti bentuk bingkai
swap('<div className="frame overflow-hidden rounded-2xl p-1.5">', '<div className="frame mx-auto overflow-hidden rounded-2xl p-1.5" style={{ width: `min(100%, calc(60dvh * ${slotW / slotH}))` }}>');
swap("{tick > 0 &&", [
  '{shape && (',
  '                <svg viewBox={`0 0 ${slotW} ${slotH}`} className="pointer-events-none absolute inset-0 h-full w-full">',
  '                  <path d={`M0 0H${slotW}V${slotH}H0Z${shapeD(shape, 0, 0, slotW, slotH)}`} fill="#000b" fillRule="evenodd" />',
  '                  <path d={shapeD(shape, 0, 0, slotW, slotH)} fill="none" stroke="#e3c57a" strokeWidth="6" />',
  '                </svg>',
  '              )}',
  '              {tick > 0 &&',
].join("\n"));

swap('<div className="grid grid-cols-3 gap-2">', '<div className="scroll-slim grid max-h-[55dvh] grid-cols-3 gap-2 overflow-y-auto p-1">');
swap("{themes}", "{frames}\n          {themes}");
swap("const themes = chips(", "const frames = chips(FRAMES.map((n) => [n]), frame, setFrame);\n  const themes = chips(");

writeFileSync(file + ".bak", asli);
writeFileSync(file, s);
console.log("Selesai. Cadangan: " + file + ".bak");