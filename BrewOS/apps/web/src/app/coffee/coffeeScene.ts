import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createEspressoPour } from "./espressoPour";

export type CoffeeScene = { render: (craft: number, pour: number, orbit?: number) => void; dispose: () => void };

const choreography = {
  Shell: { window: [.30, .62], offset: [-.35, 1.13, -.28], turn: [-.09, -.19, .09] },
  GroupHead: { window: [.38, .68], offset: [.1, .42, .37], turn: [.29, 0, -.12] },
  Portafilter: { window: [.34, .66], offset: [-.98, .08, .59], turn: [.07, -.28, .06] },
  SteamWand: { window: [.43, .71], offset: [.97, .18, .31], turn: [-.13, -.16, .28] },
  DripTray: { window: [.47, .72], offset: [.12, .07, .92], turn: [.07, .17, -.08] },
  Cup: { window: [.45, .72], offset: [.51, .27, 1.13], turn: [.04, -.57, 0] },
} as const;

const beanPositions = [
  [-1.06, .14, 1.08], [-1.44, .28, .94], [-1.28, .57, 1.20],
  [-1.63, .42, .66], [-1.75, .12, 1.19], [-.96, .35, 1.36],
] as const;

function setupShadow() {
  const size = 96;
  const image = document.createElement("canvas");
  image.width = image.height = size;
  const context = image.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(48, 48, 3, 48, 48, 48);
    gradient.addColorStop(0, "rgba(20, 7, 4, .9)");
    gradient.addColorStop(.43, "rgba(20, 7, 4, .52)");
    gradient.addColorStop(1, "rgba(20, 7, 4, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const map = new T.CanvasTexture(image);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(5.3, 3.85),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -.028, .15);
  return { shadow, map };
}

function disposeMeshes(root: T.Object3D) {
  const geometry = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  root.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    geometry.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    if (object instanceof T.InstancedMesh) object.dispose();
  });
  geometry.forEach(item => item.dispose());
  materials.forEach(item => item.dispose());
}

function studioReflections(renderer: T.WebGLRenderer) {
  const studio = new T.Scene();
  studio.background = new T.Color(0x413731);
  const panelGeometry = new T.PlaneGeometry(1, 1);

  function softbox(position: [number, number, number], width: number, height: number, color: number, intensity: number) {
    const material = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(intensity) });
    const panel = new T.Mesh(panelGeometry, material);
    panel.position.set(...position);
    panel.scale.set(width, height, 1);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }

  // The key and overhead strip define separate highlights on steel and enamel.
  softbox([-4.1, 3.0, 4.7], 4.0, 4.8, 0xffeee3, 4.4);
  softbox([.1, 5.0, 2.5], 6.2, 1.05, 0xfff5e7, 5.2);
  softbox([1.1, .8, 5.4], 4.4, 2.4, 0xf0e8df, .9);
  softbox([5.2, 1.8, -1.6], 1.25, 5.2, 0xd6e3f3, 4.2);
  softbox([.2, 1.4, -5.6], 4.0, 3.0, 0xffbb8c, 1.25);
  softbox([0, -3.3, 2.1], 5.5, 3.8, 0xc39d7a, .5);

  const generator = new T.PMREMGenerator(renderer);
  try {
    return generator.fromScene(studio, .024);
  } finally {
    generator.dispose();
    disposeMeshes(studio);
  }
}

function brushSteel(root: T.Object3D, anisotropy: number) {
  const width = 32;
  const height = 256;
  const pixels = new Uint8Array(width * height * 4);
  let seed = 16729;
  for (let row = 0; row < height; row++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const level = 126 + (seed >>> 25) * .86;
    const phase = (seed & 255) * Math.PI / 128;
    for (let column = 0; column < width; column++) {
      const variation = Math.sin(column * Math.PI / 16 + phase) * 9;
      const index = (row * width + column) * 4;
      pixels[index] = pixels[index + 1] = pixels[index + 2] = Math.round(level + variation);
      pixels[index + 3] = 255;
    }
  }

  const grain = new T.DataTexture(pixels, width, height);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.magFilter = T.LinearFilter;
  grain.anisotropy = Math.min(anisotropy, 4);
  grain.needsUpdate = true;

  const brushed = new Set<T.MeshStandardMaterial>();
  root.traverse(object => {
    if (!(object instanceof T.Mesh) || !(object.material instanceof T.MeshStandardMaterial) || object.material.name !== "Brushed steel") return;
    const positions = object.geometry.getAttribute("position");
    const uv = new Float32Array(positions.count * 2);
    for (let index = 0; index < positions.count; index++) {
      // Project along the shop grain on both the upright panel and the horizontal tray.
      uv[index * 2] = positions.getX(index) * .36;
      uv[index * 2 + 1] = positions.getY(index) * .42 + positions.getZ(index) * .51;
    }
    object.geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
    brushed.add(object.material);
  });
  for (const material of brushed) {
    material.roughness = .48;
    material.roughnessMap = grain;
    material.bumpMap = grain;
    material.bumpScale = .0014;
    material.needsUpdate = true;
  }
  return grain;
}

export async function createCoffeeScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, overlay: HTMLElement, signal: AbortSignal): Promise<CoffeeScene> {
  const response = await fetch("/models/espresso-craft.glb", { signal });
  if (!response.ok) throw new Error(`Espresso study asset returned HTTP ${response.status}`);
  const { scene: espresso } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), "/models/");

  function requiredPart(name: string) {
    const part = espresso.getObjectByName(name);
    if (!part) throw new Error(`Espresso study asset is missing the ${name} pivot`);
    return part;
  }

  let resources: (() => void) | undefined;
  try {
    signal.throwIfAborted();
    const moving = Object.entries(choreography).map(([name, spec]) => {
      const node = requiredPart(name);
      return { node, spec, origin: node.position.clone(), rotation: node.rotation.clone(), offset: new T.Vector3(...spec.offset) };
    });
    const basket = requiredPart("Portafilter");
    const labels = [...overlay.querySelectorAll<HTMLElement>("[data-part]")].map(element => ({
      element,
      node: requiredPart(element.dataset.part ?? ""),
      anchor: new T.Vector3().fromArray(element.dataset.anchor!.split(",").map(Number)),
    }));

    const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    const stage = new T.Scene();
    stage.add(espresso);
    const sceneTextures: (T.WebGLRenderTarget | T.Texture)[] = [];
    resources = () => {
      disposeMeshes(stage);
      sceneTextures.forEach(resource => resource.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    };
    const cup = requiredPart("Cup");
    const pour = createEspressoPour(cup, basket, stage);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .92;
    renderer.setClearColor(0, 0);
    sceneTextures.push(brushSteel(espresso, renderer.capabilities.getMaxAnisotropy()));

    const environment = studioReflections(renderer);
    sceneTextures.push(environment);
    stage.environment = environment.texture;
    stage.environmentIntensity = .92;

    const key = new T.DirectionalLight(0xffe2cc, 1.05);
    key.position.set(-4, 5, 4);
    const edge = new T.DirectionalLight(0xffac7c, 1.15);
    edge.position.set(4, 3, -4);
    const fill = new T.HemisphereLight(0xf3eadd, 0xaa7160, .55);
    const { shadow, map } = setupShadow();
    sceneTextures.push(map);
    stage.add(key, edge, fill, shadow);

    const camera = new T.PerspectiveCamera(31, 1, .1, 36);
    const framingTangent = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const beanMaterial = new T.MeshStandardMaterial({ color: 0x57301b, roughness: .56 });
    const groundMaterial = new T.MeshStandardMaterial({ color: 0x7b4425, roughness: .87 });
    const beans = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), beanMaterial, beanPositions.length * 2);
    const grounds = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), groundMaterial, 156);
    beans.frustumCulled = grounds.frustumCulled = false;
    beans.instanceMatrix.setUsage(T.DynamicDrawUsage);
    grounds.instanceMatrix.setUsage(T.DynamicDrawUsage);
    stage.add(beans, grounds);
    const beanCenters = beanPositions.map(position => new T.Vector3(...position));
    let seed = 8891;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const grains = Array.from({ length: grounds.count }, (_, index) => {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * .236;
      return {
        source: index % beanCenters.length,
        target: new T.Vector3(Math.cos(angle) * radius, .064 + random() * .045, Math.sin(angle) * radius),
        delay: random() * .095,
        rise: .21 + random() * .46,
        scatter: (random() - .5) * .75,
        size: .014 + random() * .019,
      };
    });
    const probe = new T.Vector3();
    const stamp = new T.Object3D();
    const smooth = T.MathUtils.smoothstep;
    let width = 0;
    let height = 0;
    let resolution = 0;

    function render(progress: number, sip: number, orbit?: number) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || signal.aborted) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      if (w !== width || h !== height || dpr !== resolution) {
        width = w;
        height = h;
        resolution = dpr;
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }

      const unfold = smooth(progress, .28, .72);
      const close = smooth(progress, .76, 1);
      const spread = unfold * (1 - close);
      const approach = smooth(progress, 0, .36);
      const swing = smooth(progress, .34, .74);
      const closeUp = smooth(sip, 0, .38);
      const bearing = orbit === undefined
        ? .49 - approach * .63 + swing * .51 + close * .22 - closeUp * .18
        : T.MathUtils.lerp(-.46, .69, smooth(orbit, 0, 1));
      const elevation = orbit === undefined ? .25 + swing * .16 - close * .04 + closeUp * .16 : .35;
      const halfHeight = Math.max(1.71 + spread * .82 - closeUp * 1.04, (2.12 + spread * .86 - closeUp * 1.38) / camera.aspect);
      const distance = halfHeight / framingTangent;
      const centerY = 1.21 + spread * .61 - closeUp * .19;
      const centerZ = .16 + spread * .48 + closeUp * .49;
      const orbitRadius = Math.cos(elevation) * distance;
      camera.position.set(Math.sin(bearing) * orbitRadius, centerY + Math.sin(elevation) * distance, centerZ + Math.cos(bearing) * orbitRadius);
      camera.lookAt(-.19 * (1 - unfold) - closeUp * .23, centerY, centerZ);

      for (const { node, origin, rotation, spec, offset } of moving) {
        const amount = smooth(progress, spec.window[0], spec.window[1]) * (1 - close);
        node.position.copy(origin).addScaledVector(offset, amount);
        node.rotation.set(rotation.x + amount * spec.turn[0], rotation.y + amount * spec.turn[1], rotation.z + amount * spec.turn[2]);
      }
      espresso.updateMatrixWorld(true);

      const lift = smooth(progress, .04, .33);
      const erosion = smooth(progress, .25, .51);
      beans.visible = erosion < 1;
      beanPositions.forEach(([x, y, z], index) => {
        const center = beanCenters[index];
        const angle = lift * 1.55 + index * .76;
        center.set(x + lift * (.27 + Math.cos(angle) * .31), y + lift * (1 + index * .11), z + lift * (.32 + Math.sin(angle) * .26));
        if (!beans.visible) return;
        for (let side = 0; side < 2; side++) {
          const lobe = side ? .045 : -.045;
          stamp.position.set(center.x + Math.cos(angle) * lobe, center.y, center.z - Math.sin(angle) * lobe);
          stamp.rotation.set(.18 + lift * .98, angle, index * .54 - lift * .75);
          stamp.scale.set(.077, .082, .155).multiplyScalar(1 - erosion);
          stamp.updateMatrix();
          beans.setMatrixAt(index * 2 + side, stamp.matrix);
        }
      });
      if (beans.visible) beans.instanceMatrix.needsUpdate = true;

      grounds.visible = progress > .25 && close < 1;
      if (grounds.visible) {
        grains.forEach(({ source, target, delay, rise, scatter, size }, index) => {
          const amount = smooth(progress, .25 + delay, .62 + delay);
          const curve = Math.sin(amount * Math.PI);
          stamp.position.copy(target).applyMatrix4(basket.matrixWorld).lerp(beanCenters[source], 1 - amount);
          stamp.position.y += curve * rise;
          stamp.position.z += curve * scatter;
          stamp.rotation.set(amount * 4 + rise, scatter * 6, amount * 5);
          stamp.scale.setScalar(Math.min(1, amount * 4) * size * (1 - close));
          stamp.updateMatrix();
          grounds.setMatrixAt(index, stamp.matrix);
        });
        grounds.instanceMatrix.needsUpdate = true;
      }
      const wipe = smooth(sip, .74, 1);
      if (wipe < 1) {
        pour.render(sip);
        renderer.render(stage, camera);
      }
      if (orbit !== undefined) return;
      cup.localToWorld(probe.set(0, .37, 0)).project(camera);
      const cremaX = (probe.x + 1) / 2;
      const cremaY = (1 - probe.y) / 2;
      const farX = Math.max(cremaX, 1 - cremaX);
      const farY = Math.max(cremaY, 1 - cremaY) / camera.aspect;
      // Match the expanding ring to the furthest stage corner at each aspect ratio.
      const coverage = Math.hypot(farX, farY) / (.19 * .84);
      overlay.style.setProperty("--crema-x", `${cremaX * 100}%`);
      overlay.style.setProperty("--crema-y", `${cremaY * 100}%`);
      overlay.style.setProperty("--crema-scale", (wipe * coverage).toFixed(4));
      overlay.style.setProperty("--crema-squash", (.48 + wipe * .52).toFixed(4));

      const opacity = smooth(spread, .52, .89);
      overlay.style.setProperty("--note-opacity", opacity.toFixed(3));
      if (opacity > 0) {
        for (const { element, node, anchor } of labels) {
          node.localToWorld(probe.copy(anchor)).project(camera);
          element.style.setProperty("--x", `${(probe.x + 1) * 50}%`);
          element.style.setProperty("--y", `${(1 - probe.y) * 50}%`);
        }
      }
    }

    return { render, dispose: resources };
  } catch (error) {
    if (resources) resources();
    else disposeMeshes(espresso);
    throw error;
  }
}
