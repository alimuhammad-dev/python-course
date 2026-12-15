import * as T from "three";

const streamVertex = /* glsl */ `
  uniform float uProgress;
  varying vec3 vViewNormal;
  varying float vHeight;

  void main() {
    float along = position.y + 0.5;
    float strand = modelMatrix[3].x * 9.0;
    float surge = sin(along * 23.0 + uProgress * 47.0 + strand);
    vec3 liquid = position;
    liquid.xz *= 0.94 + 0.11 * surge;
    liquid.x += 0.12 * sin(along * 14.0 + uProgress * 33.0 + strand) * sin(along * 3.14159);
    vHeight = along;
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(liquid, 1.0);
  }
`;

const streamFragment = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uCoffee;
  uniform vec3 uAmber;
  uniform vec3 uGlint;
  varying vec3 vViewNormal;
  varying float vHeight;

  void main() {
    vec3 normal = normalize(vViewNormal);
    float nearSide = dot(normal, normalize(vec3(-0.50, 0.12, 1.0)));
    float running = 0.54 + 0.19 * sin(vHeight * 38.0 + uProgress * 54.0);
    float colorBand = smoothstep(0.28, 0.91, nearSide) * running;
    float glint = pow(max(0.0, nearSide), 18.0) * 0.34;
    gl_FragColor = vec4(mix(uCoffee, uAmber, colorBand) + uGlint * glint, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const cremaVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewPosition;
  varying vec3 vViewNormal;

  void main() {
    vUv = uv;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = viewPosition.xyz;
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const cremaFragment = /* glsl */ `
  uniform float uProgress;
  uniform float uFlow;
  uniform float uOpacity;
  uniform float uImpactOffset;
  uniform vec3 uCoffee;
  uniform vec3 uCrema;
  uniform vec3 uGlint;
  varying vec2 vUv;
  varying vec3 vViewPosition;
  varying vec3 vViewNormal;

  float ripple(vec2 point, vec2 origin) {
    float distanceFromDrop = length(point - origin);
    float wave = sin(distanceFromDrop * 36.0 - uProgress * 63.0);
    return wave * (1.0 - smoothstep(0.07, 0.83, distanceFromDrop));
  }

  void main() {
    vec2 coffee = vUv * 2.0 - 1.0;
    float radius = length(coffee);
    float angle = atan(coffee.y, coffee.x + 0.000001);
    float crease = sin(angle * 4.0 + radius * 22.0 - uProgress * 10.0);
    float streak = sin(coffee.x * 44.0 + coffee.y * 51.0 + crease * 1.9);
    float rings = ripple(coffee, vec2(-uImpactOffset, 0.06)) + ripple(coffee, vec2(uImpactOffset, 0.06));
    float swirl = smoothstep(-0.48, 0.75, crease * 0.59 + streak * 0.24 + rings * uFlow * 0.4);
    float rim = smoothstep(0.77, 1.0, radius);
    float nearSide = max(0.0, dot(normalize(vViewNormal), normalize(-vViewPosition)));
    float gleam = pow(1.0 - nearSide, 3.0) * (0.07 + 0.07 * swirl);
    vec3 surface = mix(uCoffee, uCrema, (0.22 + swirl * 0.65) * (1.0 - rim * 0.47));
    gl_FragColor = vec4(surface + uGlint * (gleam + max(rings, 0.0) * uFlow * 0.04), uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Local attachment coordinates come from the espresso-craft GLB's cup and twin spouts.
const bakedCoffeeHeight = 0.371;
const cupFloor = 0.131;
const cupProfile = [
  { height: cupFloor, radius: 0.145 },
  { height: 0.173, radius: 0.199 },
  { height: 0.242, radius: 0.232 },
  { height: 0.322, radius: 0.248 },
  { height: bakedCoffeeHeight, radius: 0.256 },
];

function cupRadius(height: number) {
  for (let index = 1; index < cupProfile.length; index += 1) {
    const lower = cupProfile[index - 1];
    const upper = cupProfile[index];
    if (height <= upper.height) {
      return T.MathUtils.lerp(lower.radius, upper.radius, (height - lower.height) / (upper.height - lower.height));
    }
  }
  return cupProfile[cupProfile.length - 1].radius;
}

export function createEspressoPour(cup: T.Object3D, portafilter: T.Object3D, stage: T.Scene) {
  const bakedCrema = cup.getObjectByName("Cup_Amber_crema");
  const bakedEspresso = cup.getObjectByName("Cup_Espresso");
  const cremaUniforms = {
    uProgress: { value: 0 },
    uFlow: { value: 0 },
    uOpacity: { value: 1 },
    uImpactOffset: { value: 0 },
    uCoffee: { value: new T.Color(0x813d23) },
    uCrema: { value: new T.Color(0xc18750) },
    uGlint: { value: new T.Color(0xe9b988) },
  };
  const surface = new T.Mesh(new T.CircleGeometry(1, 48), new T.ShaderMaterial({
    vertexShader: cremaVertex,
    fragmentShader: cremaFragment,
    uniforms: cremaUniforms,
    transparent: true,
    depthWrite: false,
  }));
  surface.name = "AnimatedCrema";
  surface.rotation.x = -Math.PI / 2;
  surface.visible = false;
  cup.add(surface);

  const streamUniforms = {
    uProgress: { value: 0 },
    uCoffee: { value: new T.Color(0x66331b) },
    uAmber: { value: new T.Color(0xbd793b) },
    uGlint: { value: new T.Color(0xc99866) },
  };
  const streamMaterial = new T.ShaderMaterial({
    vertexShader: streamVertex,
    fragmentShader: streamFragment,
    uniforms: streamUniforms,
  });
  const streamGeometry = new T.CylinderGeometry(1, 0.72, 1, 10, 12);
  const streams = [-1, 1].map(side => {
    const mesh = new T.Mesh(streamGeometry, streamMaterial);
    mesh.name = side < 0 ? "LeftEspressoStream" : "RightEspressoStream";
    mesh.visible = false;
    stage.add(mesh);
    return { side, mesh };
  });

  const up = new T.Vector3(0, 1, 0);
  const spout = new T.Vector3();
  const impact = new T.Vector3();
  const top = new T.Vector3();
  const bottom = new T.Vector3();
  const direction = new T.Vector3();

  // Both effects are addressed by scroll progress, so reversing reproduces the same frame.
  function render(progress: number) {
    const p = T.MathUtils.clamp(progress, 0, 1);
    const active = p > 0 && p < 1;
    const settle = T.MathUtils.smoothstep(p, 0.91, 1);
    if (bakedCrema) bakedCrema.visible = !active || settle > 0;
    if (bakedEspresso) bakedEspresso.visible = !active || settle > 0;

    const head = T.MathUtils.smoothstep(p, 0.055, 0.25);
    const tail = T.MathUtils.smoothstep(p, 0.74, 0.91);
    const flow = head - tail;
    const fill = T.MathUtils.smoothstep(p, 0.20, 0.80);
    const level = T.MathUtils.lerp(cupFloor, bakedCoffeeHeight, fill);
    const radius = cupRadius(level);
    surface.visible = active && p > 0.19;
    surface.position.y = level + 0.0015;
    surface.scale.setScalar(radius);
    cremaUniforms.uOpacity.value = T.MathUtils.smoothstep(p, 0.19, 0.25) * (1 - settle);
    cremaUniforms.uProgress.value = p;
    cremaUniforms.uFlow.value = flow * (1 - settle);
    cremaUniforms.uImpactOffset.value = 0.107 / radius;
    streamUniforms.uProgress.value = p;

    for (const { side, mesh } of streams) {
      mesh.visible = active && flow > 0.008;
      if (!mesh.visible) continue;

      stage.worldToLocal(portafilter.localToWorld(spout.set(side * 0.15, -0.213, 0.048)));
      stage.worldToLocal(cup.localToWorld(impact.set(side * 0.107, level, -0.015)));
      top.copy(spout).lerp(impact, tail);
      bottom.copy(spout).lerp(impact, head);
      direction.subVectors(top, bottom);
      const length = direction.length();
      const width = (0.017 + 0.004 * Math.sin(p * 34 + side)) * T.MathUtils.smoothstep(flow, 0, 0.17);
      mesh.position.copy(top).lerp(bottom, 0.5);
      mesh.quaternion.setFromUnitVectors(up, direction.multiplyScalar(1 / Math.max(length, 0.0001)));
      mesh.scale.set(width, length, width);
    }
  }

  return { render };
}
