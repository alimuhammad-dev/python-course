import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(new URL("../../apps/web/package.json", import.meta.url));
const load = (specifier) => import(pathToFileURL(require.resolve(specifier)).href);
const [T, { RoundedBoxGeometry }, { mergeGeometries, mergeVertices }, { GLTFExporter }] = await Promise.all([
  load("three/src/Three.js"),
  load("three/addons/geometries/RoundedBoxGeometry.js"),
  load("three/addons/utils/BufferGeometryUtils.js"),
  load("three/addons/exporters/GLTFExporter.js"),
]);

// The binary exporter needs the browser FileReader interface for its final blob.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((bytes) => {
      this.result = bytes;
      this.onloadend();
    });
  }
};

const machine = new T.Group();
machine.name = "BrewOS_Espresso_Craft";
function finish(name, color, metalness, roughness, extra = {}) {
  return new T.MeshStandardMaterial({ name, color, metalness, roughness, ...extra });
}

const enamel = finish("Oxblood enamel", 0x9a332b, 0.27, 0.22);
const darkEnamel = finish("Oxblood trim", 0x591f1d, 0.29, 0.33);
const steel = finish("Brushed steel", 0xa8a6a0, 0.72, 0.34);
const chrome = finish("Polished steel", 0xd1d7d5, 0.87, 0.2);
const brass = finish("Satin brass", 0xbe955d, 0.75, 0.29);
const copper = finish("Drawn copper", 0x9e5138, 0.79, 0.33);
const blackenedSteel = finish("Blackened steel", 0x363734, 0.62, 0.41);
const rubber = finish("Warm black", 0x211f1d, 0.06, 0.68);
const ivory = finish("Glazed ivory ceramic", 0xf3e5d4, 0.02, 0.22);
const instrumentPaper = finish("Warm dial paper", 0xe6d6b9, 0.04, 0.57);
const crema = finish("Amber crema", 0xffffff, 0, 0.39, { vertexColors: true });
const espresso = finish("Espresso", 0x5b2918, 0, 0.34);
const pilot = finish("Amber indicator", 0xeea46b, 0.12, 0.28, { emissive: 0xaa501c, emissiveIntensity: 0.37 });

function pivot(name, origin) {
  const group = new T.Group();
  group.name = name;
  group.position.set(...origin);
  machine.add(group);
  return group;
}

function mesh(part, geometry, origin, material) {
  const item = new T.Mesh(geometry, material);
  item.position.set(...origin);
  part.add(item);
  return item;
}

function box(part, size, origin, material, radius, segments = 2) {
  return mesh(part, new RoundedBoxGeometry(...size, segments, radius), origin, material);
}

function cylinder(part, radii, height, origin, material, segments = 28) {
  return mesh(part, new T.CylinderGeometry(...radii, height, segments), origin, material);
}

function rod(part, from, to, radius, material, segments = 16) {
  const start = new T.Vector3(...from);
  const end = new T.Vector3(...to);
  const center = start.clone().lerp(end, 0.5).toArray();
  const axis = end.sub(start);
  const item = cylinder(part, [radius, radius], axis.length(), center, material, segments);
  item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
  return item;
}

function tubing(part, points, radius, material, segments = 24) {
  const path = new T.CatmullRomCurve3(points.map((point) => new T.Vector3(...point)));
  return mesh(part, new T.TubeGeometry(path, segments, radius, 10, false), [0, 0, 0], material);
}

function face(part, radius, depth, position, material, segments = 40) {
  const item = cylinder(part, [radius, radius], depth, position, material, segments);
  item.rotation.x = Math.PI / 2;
  return item;
}

function roundedContour(path, x, y, width, height, radius) {
  const right = x + width;
  const top = y + height;
  path.moveTo(x + radius, y);
  path.lineTo(right - radius, y);
  path.quadraticCurveTo(right, y, right, y + radius);
  path.lineTo(right, top - radius);
  path.quadraticCurveTo(right, top, right - radius, top);
  path.lineTo(x + radius, top);
  path.quadraticCurveTo(x, top, x, top - radius);
  path.lineTo(x, y + radius);
  path.quadraticCurveTo(x, y, x + radius, y);
  path.closePath();
  return path;
}

function panel(part, shape, depth, origin, material, bevel = 0.008) {
  const geometry = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 3,
  });
  return mesh(part, geometry, origin, material);
}

function hexNut(part, position, radius, depth, material, axis = "y") {
  const nut = cylinder(part, [radius, radius], depth, position, material, 6);
  if (axis === "x") nut.rotation.z = Math.PI / 2;
  if (axis === "z") nut.rotation.x = Math.PI / 2;
  return nut;
}

const chassis = pivot("Chassis", [0, 0, 0]);
box(chassis, [2.62, 0.204, 2.25], [0, 0.241, -0.19], enamel, 0.089);
box(chassis, [2.49, 0.069, 2.10], [0, 0.128, -0.196], blackenedSteel, 0.03);
box(chassis, [2.29, 0.038, 2.01], [0, 0.346, -0.216], chrome, 0.017);
box(chassis, [2.20, 1.43, 0.056], [0, 1.009, -1.119], blackenedSteel, 0.02);
box(chassis, [2.02, 0.965, 0.083], [0, 0.984, -0.258], chrome, 0.035);
box(chassis, [1.89, 0.860, 0.033], [0, 0.983, -0.204], steel, 0.016);
box(chassis, [2.12, 0.077, 0.135], [0, 1.48, -0.303], blackenedSteel, 0.03);
for (const x of [-1.02, 1.02]) {
  box(chassis, [0.108, 1.42, 0.104], [x, 1.036, -0.461], blackenedSteel, 0.029);
  for (const z of [-0.94, 0.65]) {
    cylinder(chassis, [0.146, 0.137], 0.055, [x, 0.108, z], steel);
    cylinder(chassis, [0.141, 0.113], 0.084, [x, 0.042, z], rubber);
  }
}

// The hidden deck stays with the frame during the shell lift.
box(chassis, [2.04, 0.071, 0.78], [0, 1.455, -0.702], blackenedSteel, 0.03);
function boiler(y, z, length, radius, material) {
  const end = length / 2;
  rod(chassis, [-end, y, z], [end, y, z], radius, material, 40);
  for (const side of [-1, 1]) {
    const x = side * end;
    rod(chassis, [x, y, z], [x + side * 0.054, y, z], radius + 0.016, chrome, 40);
    rod(chassis, [x + side * 0.052, y, z], [x + side * 0.079, y, z], radius - 0.035, steel, 40);
    hexNut(chassis, [x + side * 0.087, y, z], radius * 0.29, 0.058, brass, "x");
  }
}
boiler(1.902, -0.761, 1.53, 0.217, steel);
boiler(1.715, -0.314, 1.06, 0.143, chrome);
for (const x of [-0.61, 0.46]) {
  const band = mesh(chassis, new T.TorusGeometry(0.219, 0.014, 8, 36), [x, 1.902, -0.761], chrome);
  band.rotation.y = Math.PI / 2;
}
for (const [x, y, z] of [[-0.52, 2.129, -0.745], [0.33, 2.129, -0.76], [-0.28, 1.855, -0.31], [0.38, 1.852, -0.319]]) {
  hexNut(chassis, [x, y, z], 0.061, 0.063, brass);
}
tubing(chassis, [[-0.52, 2.145, -0.745], [-0.52, 2.23, -0.745], [-0.74, 2.235, -0.62], [-0.73, 2.12, -0.39], [-0.54, 1.94, -0.38], [-0.28, 1.865, -0.31]], 0.023, copper);
tubing(chassis, [[0.33, 2.158, -0.76], [0.36, 2.217, -0.76], [0.68, 2.204, -0.57], [0.73, 2.05, -0.39], [0.61, 1.97, -0.14], [0.57, 1.8, -0.077]], 0.022, copper);
tubing(chassis, [[0.38, 1.866, -0.319], [0.38, 1.958, -0.318], [0.14, 1.987, -0.16], [-0.23, 1.97, 0.007], [-0.23, 1.82, 0.096]], 0.024, copper);
tubing(chassis, [[0.871, 1.902, -0.761], [0.98, 1.855, -0.78], [1.015, 1.649, -0.745], [0.87, 1.437, -0.81]], 0.035, blackenedSteel, 16);

const shell = pivot("Shell", [0, 2.07, -0.02]);
box(shell, [2.59, 0.531, 1.86], [0, 0.045, -0.257], enamel, 0.128);
box(shell, [2.60, 0.144, 0.36], [0, 0.263, 0.663], enamel, 0.069);
box(shell, [2.55, 0.043, 0.204], [0, 0.198, 0.722], chrome, 0.016);
box(shell, [2.48, 0.405, 0.115], [0, -0.018, 0.651], steel, 0.055);
box(shell, [2.41, 0.351, 0.035], [0, -0.016, 0.711], blackenedSteel, 0.017);
box(shell, [2.58, 0.098, 0.235], [0, -0.238, 0.682], enamel, 0.046);
box(shell, [2.52, 0.029, 0.188], [0, -0.285, 0.69], chrome, 0.013);
box(shell, [2.11, 0.142, 1.62], [0, -0.244, -0.14], darkEnamel, 0.056);
box(shell, [2.16, 0.405, 0.053], [0, -0.051, -1.261], blackenedSteel, 0.024);

// Rounded openings in the crown and formed cheeks cut through the shell skins.
const crown = roundedContour(new T.Shape(), -1.105, -0.996, 2.21, 1.492, 0.079);
for (let slot = 0; slot < 7; slot += 1) {
  crown.holes.push(roundedContour(new T.Path(), -0.832, -0.843 + slot * 0.181, 1.664, 0.059, 0.027));
}
panel(shell, crown, 0.033, [0, 0.373, 0], steel, 0.005).rotation.x = Math.PI / 2;
box(shell, [2.10, 0.031, 1.39], [0, 0.331, -0.25], rubber, 0.014);
for (const x of [-1.06, 1.06]) {
  tubing(shell, [[x, 0.352, 0.50], [x, 0.446, 0.47], [x, 0.479, 0.341], [x, 0.477, -0.746], [x, 0.45, -0.845], [x, 0.353, -0.879]], 0.022, chrome);
}
rod(shell, [-1.058, 0.475, -0.829], [1.058, 0.475, -0.829], 0.022, chrome);

const cheek = new T.Shape();
cheek.moveTo(-1.267, -1.595);
cheek.quadraticCurveTo(-1.326, -1.596, -1.33, -1.486);
cheek.lineTo(-1.33, 0.172);
cheek.quadraticCurveTo(-1.328, 0.3, -1.183, 0.32);
cheek.lineTo(0.574, 0.32);
cheek.quadraticCurveTo(0.731, 0.318, 0.745, 0.184);
cheek.lineTo(0.694, -0.161);
cheek.quadraticCurveTo(0.661, -0.273, 0.51, -0.287);
cheek.lineTo(0.032, -0.447);
cheek.quadraticCurveTo(-0.19, -0.52, -0.326, -0.736);
cheek.lineTo(-0.775, -1.489);
cheek.quadraticCurveTo(-0.834, -1.59, -0.945, -1.595);
cheek.closePath();
for (let slot = 0; slot < 7; slot += 1) {
  const travel = slot * 0.111;
  cheek.holes.push(roundedContour(new T.Path(), -1.065 + travel, -0.34 + travel * 0.18, 0.063, 0.379, 0.031));
}
for (const side of [-1, 1]) {
  panel(shell, cheek, 0.044, [side * 1.296 + 0.022, 0, 0], enamel, 0.01).rotation.y = -Math.PI / 2;
  box(shell, [0.023, 0.536, 0.92], [side * 1.251, -0.105, -0.774], blackenedSteel, 0.011);
  tubing(shell, [[side * 1.31, -1.49, -0.932], [side * 1.312, -1.34, -0.776], [side * 1.312, -0.728, -0.373], [side * 1.312, -0.517, -0.142], [side * 1.31, -0.458, 0.062]], 0.009, chrome, 18);
}

const digitSegments = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const segmentPoints = {
  a: [[0.08, 0.5], [0.52, 0.5]], b: [[0.58, 0.42], [0.58, 0.08]],
  c: [[0.58, -0.08], [0.58, -0.42]], d: [[0.08, -0.5], [0.52, -0.5]],
  e: [[0, -0.42], [0, -0.08]], f: [[0, 0.08], [0, 0.42]], g: [[0.08, 0], [0.52, 0]],
};

function digits(text, x, y, z, height, material) {
  for (const [index, digit] of [...text].entries()) {
    const offset = x + index * height * 0.76;
    const point = ([u, v]) => [offset + u * height, y + v * height, z];
    for (const segment of digitSegments[Number(digit)]) {
      const [from, to] = segmentPoints[segment];
      rod(shell, point(from), point(to), height * 0.055, material, 6);
    }
  }
}

function gauge(x, needle, legends) {
  const y = -0.018;
  face(shell, 0.174, 0.059, [x, y, 0.737], chrome);
  face(shell, 0.151, 0.025, [x, y, 0.78], brass);
  face(shell, 0.134, 0.011, [x, y, 0.796], instrumentPaper);
  const point = (angle, radius, z) => [x + Math.sin(angle) * radius, y + Math.cos(angle) * radius, z];
  for (let index = 0; index <= 20; index += 1) {
    const angle = -2.19 + index * 0.219;
    const size = index % 5 === 0 ? 0.094 : 0.109;
    rod(shell, point(angle, size, 0.803), point(angle, 0.123, 0.803), 0.0026, rubber, 6);
    if (index % 5 === 0) {
      const [left, baseline] = point(angle, 0.075, 0.803);
      const label = legends[index / 5];
      digits(label, left - 0.006 * label.length, baseline, 0.804, 0.019, rubber);
    }
  }
  rod(shell, point(needle + Math.PI, 0.026, 0.809), point(needle, 0.103, 0.809), 0.0043, enamel, 8);
  face(shell, 0.018, 0.012, [x, y, 0.812], chrome, 20);
}

gauge(-0.886, 0.86, ["0", "3", "6", "9", "12"]);
gauge(-0.493, -0.52, ["0", "1", "2", "3", "4"]);

box(shell, [0.339, 0.117, 0.041], [0.047, 0.071, 0.74], chrome, 0.017, 1);
box(shell, [0.305, 0.091, 0.033], [0.047, 0.071, 0.763], rubber, 0.013, 1);
digits("93", 0.011, 0.071, 0.785, 0.063, pilot);
box(shell, [0.198, 0.089, 0.041], [0.047, -0.075, 0.744], brass, 0.02, 1);
box(shell, [0.154, 0.061, 0.086], [0.047, -0.073, 0.789], blackenedSteel, 0.023, 1);
box(shell, [0.093, 0.044, 0.015], [0.047, -0.066, 0.832], chrome, 0.007, 1);

for (const [x, radius] of [[0.605, 0.127], [0.953, 0.112]]) {
  face(shell, radius + 0.024, 0.051, [x, -0.002, 0.745], chrome);
  face(shell, radius + 0.008, 0.039, [x, -0.002, 0.78], brass);
  face(shell, radius, 0.097, [x, -0.002, 0.841], blackenedSteel, 32);
  face(shell, radius * 0.83, 0.016, [x, -0.002, 0.895], rubber, 28);
  for (let rib = 0; rib < 16; rib += 1) {
    const angle = (rib / 16) * 2 * Math.PI;
    const u = x + Math.sin(angle) * radius;
    const v = -0.002 + Math.cos(angle) * radius;
    rod(shell, [u, v, 0.803], [u, v, 0.879], 0.009, rubber, 8);
  }
  rod(shell, [x, 0.073, 0.905], [x, 0.095, 0.905], 0.006, chrome, 8);
}
face(shell, 0.019, 0.013, [0.35, 0.09, 0.738], pilot, 16);
for (const x of [-1.119, 1.119]) {
  face(shell, 0.022, 0.014, [x, -0.124, 0.739], chrome, 16);
  rod(shell, [x - 0.012, -0.129, 0.748], [x + 0.012, -0.119, 0.748], 0.003, rubber, 6);
}

const groupHead = pivot("GroupHead", [-0.23, 1.67, 0.555]);
box(groupHead, [0.592, 0.063, 0.54], [0, 0.164, 0], blackenedSteel, 0.023);
hexNut(groupHead, [0, 0.193, -0.136], 0.103, 0.08, brass);
cylinder(groupHead, [0.265, 0.303], 0.145, [0, 0.067, 0], chrome, 40);
cylinder(groupHead, [0.319, 0.332], 0.058, [0, -0.021, 0], steel, 40);
cylinder(groupHead, [0.337, 0.337], 0.062, [0, -0.079, 0], brass, 40);
cylinder(groupHead, [0.322, 0.322], 0.056, [0, -0.128, 0], chrome, 40);
cylinder(groupHead, [0.293, 0.293], 0.038, [0, -0.158, 0], rubber, 36);
cylinder(groupHead, [0.229, 0.223], 0.024, [0, -0.182, 0], steel, 36);
for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
  hexNut(groupHead, [Math.sin(angle) * 0.264, 0.135, Math.cos(angle) * 0.235], 0.044, 0.04, chrome);
}
for (const [radius, count] of [[0.077, 6], [0.142, 10], [0.194, 14]]) {
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * 2 * Math.PI;
    cylinder(groupHead, [0.008, 0.008], 0.003, [Math.sin(angle) * radius, -0.195, Math.cos(angle) * radius], rubber, 6);
  }
}
hexNut(groupHead, [0, -0.197, 0], 0.037, 0.011, chrome);

const portafilter = pivot("Portafilter", [-0.23, 1.395, 0.555]);
const basketProfile = [[0, -0.093], [0.224, -0.093], [0.254, -0.076], [0.286, -0.023], [0.328, 0.048], [0.333, 0.068], [0.324, 0.080], [0.299, 0.081], [0.287, 0.065], [0.266, -0.037], [0, -0.037]];
mesh(portafilter, new T.LatheGeometry(basketProfile.map(([r, y]) => new T.Vector2(r, y)), 48), [0, 0, 0], chrome);
cylinder(portafilter, [0.256, 0.256], 0.012, [0, -0.029, 0], steel, 36);
for (const x of [-0.312, 0.312]) {
  box(portafilter, [0.103, 0.042, 0.131], [x, 0.04, -0.024], chrome, 0.014, 1);
}
rod(portafilter, [-0.17, 0.004, 0.15], [-0.495, -0.031, 0.43], 0.066, chrome, 20);
rod(portafilter, [-0.425, -0.026, 0.372], [-0.484, -0.032, 0.427], 0.085, brass, 24);

const gripStart = new T.Vector3(-0.476, -0.031, 0.42);
const gripAxis = new T.Vector3(-0.454, -0.052, 0.43);
const gripProfile = [[0, 0], [0.073, 0], [0.085, 0.08], [0.092, 0.22], [0.097, 0.48], [0.11, 0.83], [0.103, 0.946], [0.082, 1], [0, 1]];
const grip = mesh(portafilter, new T.LatheGeometry(gripProfile.map(([r, along]) => new T.Vector2(r, along * gripAxis.length())), 36), gripStart.toArray(), rubber);
grip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), gripAxis.normalize());
rod(portafilter, [-0.918, -0.081, 0.839], [-0.949, -0.085, 0.865], 0.079, chrome, 24);
for (const side of [-1, 1]) {
  tubing(portafilter, [[0, -0.081, -0.032], [side * 0.058, -0.131, -0.013], [side * 0.137, -0.149, 0.042], [side * 0.15, -0.205, 0.048]], 0.033, chrome);
  cylinder(portafilter, [0.028, 0.024], 0.014, [side * 0.15, -0.207, 0.048], blackenedSteel, 14);
}

const wand = pivot("SteamWand", [0.94, 1.73, 0.55]);
hexNut(wand, [0, 0.047, 0], 0.109, 0.074, brass);
cylinder(wand, [0.064, 0.064], 0.052, [0, -0.006, 0], steel, 20);
mesh(wand, new T.SphereGeometry(0.061, 24, 12), [0.005, -0.042, 0.014], chrome);
tubing(wand, [[0, -0.035, 0.012], [0.056, -0.19, 0.083], [0.228, -0.43, 0.143], [0.326, -0.755, 0.267], [0.391, -0.915, 0.335]], 0.034, chrome);
rod(wand, [0.135, -0.298, 0.108], [0.248, -0.461, 0.159], 0.055, rubber, 22);
for (const length of [0.035, 0.067, 0.099, 0.131]) {
  const x = 0.135 + length * 0.65;
  const y = -0.298 - length;
  const z = 0.108 + length * 0.31;
  rod(wand, [x, y, z], [x + 0.007, y - 0.01, z + 0.003], 0.057, blackenedSteel, 16);
}
rod(wand, [0.383, -0.888, 0.324], [0.412, -0.949, 0.348], 0.043, chrome, 20);
rod(wand, [0.41, -0.943, 0.347], [0.417, -0.955, 0.35], 0.022, blackenedSteel, 14);

const tray = pivot("DripTray", [0, 0.379, 0.315]);
box(tray, [2.312, 0.077, 1.214], [0, -0.017, 0], blackenedSteel, 0.035);
box(tray, [2.35, 0.065, 1.231], [0, 0.025, 0], chrome, 0.029);
box(tray, [2.163, 0.039, 1.051], [0, 0.074, 0], rubber, 0.017);
const grate = roundedContour(new T.Shape(), -1.147, -0.595, 2.294, 1.19, 0.052);
for (let slot = 0; slot < 14; slot += 1) {
  const x = -1.007 + slot * 0.147;
  grate.holes.push(roundedContour(new T.Path(), x, -0.478, 0.078, 0.956, 0.037));
}
panel(tray, grate, 0.025, [0, 0.107, 0], steel, 0.004).rotation.x = Math.PI / 2;
for (const x of [-1.088, 1.088]) {
  rod(tray, [x, 0.106, -0.516], [x, 0.106, 0.516], 0.012, chrome, 10);
}

const cup = pivot("Cup", [-0.23, 0.5, 0.63]);
const saucerProfile = [[0, 0], [0.19, 0], [0.24, 0.008], [0.31, 0.025], [0.404, 0.056], [0.425, 0.07], [0.429, 0.085], [0.418, 0.095], [0.389, 0.09], [0.324, 0.061], [0.257, 0.046], [0.205, 0.043], [0.171, 0.031], [0, 0.031]];
mesh(cup, new T.LatheGeometry(saucerProfile.map(([r, y]) => new T.Vector2(r, y)), 48), [0, 0, 0], ivory);
const cupProfile = [[0, 0.032], [0.142, 0.032], [0.179, 0.047], [0.188, 0.082], [0.192, 0.112], [0.229, 0.154], [0.26, 0.218], [0.281, 0.294], [0.295, 0.411], [0.293, 0.426], [0.286, 0.433], [0.276, 0.432], [0.265, 0.421], [0.251, 0.322], [0.236, 0.242], [0.207, 0.167], [0.156, 0.121], [0, 0.121]];
mesh(cup, new T.LatheGeometry(cupProfile.map(([r, y]) => new T.Vector2(r, y)), 48), [0, 0, 0], ivory);
tubing(cup, [[0.253, 0.324, 0], [0.359, 0.37, 0], [0.452, 0.341, 0], [0.467, 0.266, 0], [0.405, 0.191, 0], [0.231, 0.166, 0]], 0.034, ivory);
cylinder(cup, [0.259, 0.252], 0.012, [0, 0.364, 0], espresso, 48);

// Color variation baked into the surface captures crema without a texture request.
const coffee = new T.LatheGeometry(Array.from({ length: 13 }, (_, index) => new T.Vector2((12 - index) * 0.02135, 0.371)), 56);
const coffeePositions = coffee.getAttribute("position");
const coffeeColors = new Float32Array(coffeePositions.count * 3);
const paleCrema = new T.Color(0xc2874c);
const deepCrema = new T.Color(0x8a4729);
const coffeeColor = new T.Color();
for (let index = 0; index < coffeePositions.count; index += 1) {
  const x = coffeePositions.getX(index);
  const z = coffeePositions.getZ(index);
  const radius = Math.hypot(x, z) / 0.2562;
  const angle = Math.atan2(z, x);
  const edge = Math.max(0, (radius - 0.82) * 2.2);
  const motion = (Math.sin(radius * 13 + angle * 2.2) * 0.14 + Math.sin(x * 41 + z * 22) * 0.054) * radius;
  coffeeColor.copy(paleCrema).lerp(deepCrema, T.MathUtils.clamp(0.27 + edge + motion, 0, 1));
  coffeeColor.toArray(coffeeColors, index * 3);
}
coffee.setAttribute("color", new T.BufferAttribute(coffeeColors, 3));
mesh(cup, coffee, [0, 0, 0], crema);

// Bake geometry into each part's own coordinate frame and share material batches.
for (const part of machine.children) {
  const batches = new Map();
  for (const item of [...part.children]) {
    item.updateMatrix();
    const geometry = item.geometry;
    geometry.deleteAttribute("uv");
    geometry.applyMatrix4(item.matrix);
    const indexed = geometry.index ? geometry : mergeVertices(geometry);
    const batch = batches.get(item.material) ?? [];
    batch.push(indexed);
    batches.set(item.material, batch);
    part.remove(item);
  }
  for (const [material, geometries] of batches) {
    const geometry = mergeGeometries(geometries);
    if (!geometry) throw new Error(`Could not join ${part.name} in ${material.name}`);
    const section = new T.Mesh(geometry, material);
    section.name = `${part.name}_${material.name.replaceAll(" ", "_")}`;
    part.add(section);
  }
}

const bounds = new T.Box3().setFromObject(machine);
let triangles = 0;
let materialBatches = 0;
machine.traverse((part) => {
  if (!part.isMesh) return;
  triangles += part.geometry.index.count / 3;
  materialBatches += 1;
});

const file = new URL("../../apps/web/public/models/espresso-craft.glb", import.meta.url);
const result = await new GLTFExporter().parseAsync(machine, { binary: true, trs: true });
await mkdir(dirname(fileURLToPath(file)), { recursive: true });
await writeFile(file, Buffer.from(result));
console.log(JSON.stringify({
  bytes: result.byteLength,
  triangles,
  materialBatches,
  min: bounds.min.toArray(),
  max: bounds.max.toArray(),
  pivots: machine.children.map(({ name, position }) => ({ name, position: position.toArray() })),
}));
