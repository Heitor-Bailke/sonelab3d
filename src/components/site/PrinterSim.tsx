import { useEffect, useRef, useState } from "react";

type Piece = { name: string; radius: (t: number) => number; color: (t: number) => string; twist?: boolean };
const LAYERS = 96;
const DURATION = 13; // segundos por peça
const LAYER_H = 0.2; // mm, para os números do painel

const lerpHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
};
const RAINBOW = ["#C8423A", "#E27A36", "#E7B93C", "#3E8C5A", "#2F6FB0", "#9C86C4"];
const PIECES: Piece[] = [
  { name: "Vaso degradê", radius: (t) => 0.55 + 0.45 * Math.sin(Math.PI * (0.15 + t * 0.85)) - 0.18 * t, color: (t) => (t < 0.5 ? lerpHex("#2F6FB0", "#3AA6A0", t * 2) : lerpHex("#3AA6A0", "#B8A277", (t - 0.5) * 2)) },
  { name: "Vaso arco-íris", radius: (t) => 0.7 + 0.12 * Math.sin(t * Math.PI * 4), color: (t) => RAINBOW[Math.min(5, Math.floor(t * 6))] ?? "#C8423A" },
  { name: "Cone verde", radius: (t) => 0.95 * (1 - t) + 0.08, color: (t) => lerpHex("#2E6B45", "#9ED8BF", t) },
  { name: "Torre em espiral", radius: (t) => 0.5 + 0.045 * Math.sin(t * Math.PI * 8), color: (t) => lerpHex("#7A2F3E", "#E28FA8", t), twist: true },
];

function Fallback() {
  return (
    <svg viewBox="0 0 320 260" className="h-full w-full" role="img" aria-label="Vaso degradê pronto sobre a mesa da impressora">
      <rect width="320" height="260" fill="#0B141B" />
      <rect y="214" width="320" height="46" fill="#111D26" />
      <path d="M0 214h320" stroke="#30414D" strokeOpacity=".65" />
      <path d="M34 224V36h8v188M278 224V36h8v188" fill="#E2E6E7" />
      <rect x="30" y="20" width="260" height="18" rx="2" fill="#E2E6E7" />
      <rect x="32" y="34" width="256" height="4" fill="#151B20" />
      <path d="M42 62h236v8H42z" fill="#AEBBC2" />
      <path d="M287 220V92h5v128M310 220V92h5v128M287 94h28v5h-28M287 216h28v5h-28" fill="#E2E6E7" />
      <path d="M296 110C298 52 221 39 170 49M308 110C308 49 226 37 170 49M296 136C292 54 218 38 170 49M308 136C305 54 224 38 170 49" fill="none" stroke="#D9E1E4" strokeOpacity=".8" strokeWidth="1.5" />
      <circle cx="296" cy="117" r="6" fill="#2F6FB0" stroke="#E2E6E7" strokeWidth="2" />
      <circle cx="308" cy="117" r="6" fill="#3AA6A0" stroke="#E2E6E7" strokeWidth="2" />
      <circle cx="296" cy="143" r="6" fill="#E7B93C" stroke="#E2E6E7" strokeWidth="2" />
      <circle cx="308" cy="143" r="6" fill="#C8423A" stroke="#E2E6E7" strokeWidth="2" />
      <rect x="145" y="48" width="30" height="28" rx="3" fill="#151B20" />
      <path d="M153 76h14l-5 12h-4z" fill="#B8A277" />
      <path d="M159 88v14" stroke="#E7B93C" strokeWidth="3" />
      <ellipse cx="160" cy="222" rx="112" ry="18" fill="#16252F" stroke="#AEBBC2" strokeWidth="1" />
      <defs><linearGradient id="vg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#2F6FB0" /><stop offset=".5" stopColor="#3AA6A0" /><stop offset="1" stopColor="#B8A277" /></linearGradient></defs>
      <path d="M118 218c-14-40-4-90 20-120h44c24 30 34 80 20 120z" fill="url(#vg)" />
      {Array.from({ length: 24 }, (_, i) => <line key={i} x1="110" x2="210" y1={100 + i * 5} y2={100 + i * 5} stroke="#1A2F41" strokeOpacity=".15" />)}
    </svg>
  );
}

export function PrinterSim() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const hud = useRef<{ title: HTMLSpanElement | null; layer: HTMLSpanElement | null; height: HTMLSpanElement | null; time: HTMLSpanElement | null; bar: HTMLDivElement | null; status: HTMLSpanElement | null }>({ title: null, layer: null, height: null, time: null, bar: null, status: null });
  const [mode, setMode] = useState<"loading" | "3d" | "fallback">("loading");

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode("fallback"); return; }
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const io = new IntersectionObserver(async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      try {
        const THREE = await import("three");
        if (cancelled) return;
        cleanup = start(THREE);
      } catch { setMode("fallback"); }
    }, { rootMargin: "200px" });
    io.observe(el);

    function start(THREE: typeof import("three")) {
      const host = canvasHost.current!;
      let renderer: import("three").WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setMode("fallback"); return () => {}; }
      setMode("3d");
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      scene.background = new THREE.Color(0x0b141b);
      scene.fog = new THREE.Fog(0x0b141b, 16, 40);
      scene.add(new THREE.AmbientLight(0xb8d3e2, 0.55));
      const sun = new THREE.DirectionalLight(0xdfeaf2, 2.2);
      sun.position.set(3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
      Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
      scene.add(sun);
      scene.add(new THREE.HemisphereLight(0xb8d3e2, 0x1a2f41, 0.6));
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshStandardMaterial({ color: 0x111d26, roughness: 1 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.01;
      floor.receiveShadow = true;
      scene.add(floor);

      // Mesa e estrutura da impressora
      const frameHalf = 2.05;
      const frameHeight = 3.85;
      const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xe2e6e7, metalness: 0.18, roughness: 0.5 });
      const steel = new THREE.MeshStandardMaterial({ color: 0xb1bdc3, metalness: 0.55, roughness: 0.38 });
      const detailMaterial = new THREE.MeshStandardMaterial({ color: 0x151b20, metalness: 0.28, roughness: 0.58 });
      const bedMaterial = new THREE.MeshStandardMaterial({ color: 0x223542, roughness: 0.78 });
      const printerFrame = new THREE.Group();
      const addFrameBar = (width: number, height: number, depth: number, x: number, y: number, z: number) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), frameMaterial);
        bar.position.set(x, y, z);
        bar.castShadow = true;
        printerFrame.add(bar);
      };
      for (const x of [-frameHalf, frameHalf]) {
        for (const z of [-frameHalf, frameHalf]) addFrameBar(0.12, frameHeight, 0.12, x, frameHeight / 2, z);
        addFrameBar(0.12, 0.14, frameHalf * 2, x, 0.14, 0);
        addFrameBar(0.16, 0.14, frameHalf * 2, x, frameHeight - 0.08, 0);
      }
      for (const z of [-frameHalf, frameHalf]) {
        addFrameBar(frameHalf * 2, 0.14, 0.12, 0, 0.14, z);
        addFrameBar(frameHalf * 2, 0.14, 0.16, 0, frameHeight - 0.08, z);
      }
      addFrameBar(0.12, 0.1, frameHalf * 2, frameHalf, frameHeight - 0.55, 0);
      scene.add(printerFrame);
      for (const x of [-frameHalf, frameHalf]) {
        for (const z of [-frameHalf, frameHalf]) {
          const joint = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.19), detailMaterial);
          joint.position.set(x, frameHeight - 0.18, z);
          joint.castShadow = true;
          scene.add(joint);
        }
      }
      const coverGasket = new THREE.Mesh(new THREE.BoxGeometry(frameHalf * 2 + 0.26, 0.05, frameHalf * 2 + 0.26), detailMaterial);
      coverGasket.position.y = frameHeight - 0.015;
      scene.add(coverGasket);
      const topCover = new THREE.Mesh(new THREE.BoxGeometry(frameHalf * 2 + 0.22, 0.16, frameHalf * 2 + 0.22), frameMaterial);
      topCover.position.y = frameHeight + 0.07;
      topCover.castShadow = true;
      scene.add(topCover);
      const ventPanel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.025, 0.34), detailMaterial);
      ventPanel.position.set(0, frameHeight + 0.165, -1.28);
      scene.add(ventPanel);
      for (const z of [-1.37, -1.28, -1.19]) {
        const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.025), steel);
        ventSlot.position.set(0, frameHeight + 0.184, z);
        scene.add(ventSlot);
      }

      const spoolColors = ["#2F6FB0", "#3AA6A0", "#E7B93C", "#C8423A"];
      const spoolOffsetX = 0.42;
      const spoolCenters = [
        { x: 2.35 + spoolOffsetX, y: 0.92, z: -0.05 },
        { x: 3.15 + spoolOffsetX, y: 0.92, z: -0.05 },
        { x: 2.35 + spoolOffsetX, y: 1.82, z: -0.05 },
        { x: 3.15 + spoolOffsetX, y: 1.82, z: -0.05 },
      ];
      const spoolFrame = new THREE.Group();
      const addSpoolFrameBar = (width: number, height: number, depth: number, x: number, y: number, z: number) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), frameMaterial);
        bar.position.set(x, y, z);
        bar.castShadow = true;
        spoolFrame.add(bar);
      };
      addSpoolFrameBar(1.65, 0.12, 0.58, 2.75 + spoolOffsetX, 0.06, -0.25);
      for (const x of [1.98 + spoolOffsetX, 3.52 + spoolOffsetX]) addSpoolFrameBar(0.1, 2.6, 0.12, x, 1.35, -0.25);
      for (const y of [0.22, 1.35, 2.4]) addSpoolFrameBar(1.65, 0.1, 0.12, 2.75 + spoolOffsetX, y, -0.25);
      scene.add(spoolFrame);

      const makeSpoolCylinder = (radius: number, depth: number, material: import("three").MeshStandardMaterial, center: { x: number; y: number; z: number }, zOffset = 0) => {
        const part = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 32), material);
        part.rotation.x = Math.PI / 2;
        part.position.set(center.x, center.y, center.z + zOffset);
        part.castShadow = true;
        scene.add(part);
        return part;
      };
      const spoolExitPoints: import("three").Vector3[] = [];
      spoolCenters.forEach((center, index) => {
        const coilMaterial = new THREE.MeshStandardMaterial({ color: spoolColors[index]!, roughness: 0.72 });
        makeSpoolCylinder(0.23, 0.14, coilMaterial, center);
        makeSpoolCylinder(0.29, 0.045, frameMaterial, center, -0.1);
        makeSpoolCylinder(0.29, 0.045, frameMaterial, center, 0.1);
        makeSpoolCylinder(0.075, 0.34, detailMaterial, center);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.012, 8, 32), detailMaterial);
        rim.position.set(center.x, center.y, center.z + 0.125);
        scene.add(rim);
        spoolExitPoints.push(new THREE.Vector3(center.x, center.y + 0.23, center.z + 0.125));
      });
      const feedPort = new THREE.Vector3(frameHalf + 0.08, frameHeight - 0.55, 0.45);
      const feedEntry = new THREE.Vector3(frameHalf - 0.13, feedPort.y, feedPort.z);
      const feedPortSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 20), detailMaterial);
      feedPortSleeve.rotation.z = Math.PI / 2;
      feedPortSleeve.position.set(feedPort.x, feedPort.y, feedPort.z);
      feedPortSleeve.castShadow = true;
      scene.add(feedPortSleeve);
      const feedTubeMaterial = new THREE.MeshStandardMaterial({
        color: 0xd9e1e4,
        metalness: 0.08,
        roughness: 0.5,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      spoolExitPoints.forEach((start, index) => {
        const highPoint = frameHeight - 0.25;
        const curve = new THREE.CubicBezierCurve3(
          start.clone(),
          new THREE.Vector3(start.x, highPoint, start.z),
          new THREE.Vector3(feedPort.x + 0.12, highPoint, feedPort.z),
          feedPort.clone(),
        );
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.022, 8, false), feedTubeMaterial);
        tube.castShadow = true;
        scene.add(tube);
        const filamentLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
          new THREE.LineBasicMaterial({ color: spoolColors[index]!, transparent: true, opacity: 0.9 }),
        );
        scene.add(filamentLine);
      });

      const bedBase = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.12, 3.86), frameMaterial);
      bedBase.position.y = -0.18;
      bedBase.castShadow = true;
      scene.add(bedBase);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.12, 3.72), bedMaterial);
      bed.position.y = -0.06; bed.receiveShadow = true; scene.add(bed);
      const levelerMaterial = new THREE.MeshStandardMaterial({ color: 0x252c31, metalness: 0.6, roughness: 0.42 });
      for (const x of [-1.9, 1.9]) {
        for (const z of [-1.9, 1.9]) {
          const leveler = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 16), levelerMaterial);
          leveler.position.set(x, -0.25, z);
          leveler.castShadow = true;
          scene.add(leveler);
        }
      }
      const grid = new THREE.GridHelper(3.55, 11, 0x657d8d, 0x354b5a);
      grid.position.y = 0.003;
      scene.add(grid);

      // Pórtico móvel, carro X e bico extrusor
      for (const x of [-1.75, 1.75]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, frameHeight - 0.4, 12), steel);
        rod.position.set(x, frameHeight / 2, 0);
        rod.castShadow = true;
        scene.add(rod);
      }
      const gantry = new THREE.Group();
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.18), steel);
      rail.castShadow = true;
      gantry.add(rail);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.025, 0.035), detailMaterial);
      belt.position.set(0, 0.09, 0);
      gantry.add(belt);
      const bearingMaterial = detailMaterial;
      const bearingBlocks: import("three").Mesh[] = [];
      const supportArms: import("three").Mesh[] = [];
      for (const x of [-1.75, 1.75]) {
        const bearing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.34), bearingMaterial);
        bearing.position.x = x;
        bearing.castShadow = true;
        gantry.add(bearing);
        bearingBlocks.push(bearing);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1), steel);
        arm.position.x = x;
        arm.castShadow = true;
        gantry.add(arm);
        supportArms.push(arm);
        const endBracket = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.22), detailMaterial);
        endBracket.position.x = x;
        endBracket.castShadow = true;
        gantry.add(endBracket);
      }
      const carriage = new THREE.Group();
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.32), detailMaterial);
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), bearingMaterial);
      motor.position.y = 0.23;
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 20), steel);
      fan.rotation.x = Math.PI / 2;
      fan.position.z = 0.17;
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xb8a277, metalness: 0.8, roughness: 0.3 }));
      const feederInlet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), detailMaterial);
      feederInlet.position.y = 0.34;
      nozzle.rotation.x = Math.PI; nozzle.position.y = -0.24; block.castShadow = true;
      carriage.add(block, motor, fan, nozzle, feederInlet); gantry.add(carriage); scene.add(gantry);
      const extrusionMaterial = new THREE.MeshStandardMaterial({ color: 0xe28fa8, roughness: 0.75 });
      const extrusion = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.024, 1, 8), extrusionMaterial);
      extrusion.visible = false;
      scene.add(extrusion);
      const FEED_SEGMENTS = 14;
      const movingFeedCurve = new THREE.CubicBezierCurve3(
        feedEntry.clone(),
        new THREE.Vector3(feedEntry.x - 0.15, feedEntry.y - 0.25, feedEntry.z),
        new THREE.Vector3(0, frameHeight - 0.85, 0),
        new THREE.Vector3(),
      );
      const movingFeedPoints = Array.from({ length: FEED_SEGMENTS + 1 }, () => new THREE.Vector3());
      const movingTubeGeometry = new THREE.CylinderGeometry(0.024, 0.024, 1, 8);
      const movingTubeSegments = Array.from({ length: FEED_SEGMENTS }, () => {
        const segment = new THREE.Mesh(movingTubeGeometry, feedTubeMaterial);
        scene.add(segment);
        return segment;
      });
      const movingFilamentMaterial = new THREE.MeshBasicMaterial({ color: spoolColors[0]!, toneMapped: false });
      const movingFilamentGeometry = new THREE.CylinderGeometry(0.01, 0.01, 1, 8);
      const movingFilamentSegments = Array.from({ length: FEED_SEGMENTS }, () => {
        const segment = new THREE.Mesh(movingFilamentGeometry, movingFilamentMaterial);
        scene.add(segment);
        return segment;
      });

      // Uma malha contínua conecta os anéis de cada camada.
      const SCALE = 2.4 / LAYERS;
      const RADIAL_SEGMENTS = 64;
      const ROW_SIZE = RADIAL_SEGMENTS + 1;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array((LAYERS + 1) * ROW_SIZE * 3);
      const colors = new Float32Array(positions.length);
      const indices: number[] = [];
      for (let layer = 0; layer < LAYERS; layer++) {
        for (let segment = 0; segment < RADIAL_SEGMENTS; segment++) {
          const a = layer * ROW_SIZE + segment;
          const b = a + ROW_SIZE;
          indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      geometry.setIndex(indices);
      const positionAttribute = new THREE.BufferAttribute(positions, 3);
      const colorAttribute = new THREE.BufferAttribute(colors, 3);
      geometry.setAttribute("position", positionAttribute);
      geometry.setAttribute("color", colorAttribute);
      geometry.setDrawRange(0, 0);
      const pieceMat = new THREE.MeshStandardMaterial({
        roughness: 0.9,
        side: THREE.DoubleSide,
        vertexColors: true,
      });
      const mesh = new THREE.Mesh(geometry, pieceMat);
      mesh.castShadow = true;
      scene.add(mesh);
      const v = new THREE.Vector3(), col = new THREE.Color();
      const white = new THREE.Color(0xffffff);
      const activeFilamentColor = new THREE.Color();
      const extrusionStart = new THREE.Vector3();
      const extrusionEnd = new THREE.Vector3();
      const extrusionDirection = new THREE.Vector3();
      const feedHeadEnd = new THREE.Vector3();
      const feedDirection = new THREE.Vector3();
      const up = new THREE.Vector3(0, 1, 0);

      let pieceIdx = 0, elapsed = 0, phase: "print" | "done" | "fade" = "print", phaseT = 0;
      const pad = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");
      const used: string[] = [];
      const setPiece = (i: number) => {
        pieceIdx = i; elapsed = 0; phase = "print"; used.length = 0; geometry.setDrawRange(0, 0);
        pieceMat.opacity = 1; pieceMat.transparent = false; pieceMat.needsUpdate = true;
        const p = PIECES[i]!;
        for (let layer = 0; layer <= LAYERS; layer++) {
          const t = layer / LAYERS;
          const radius = p.radius(t);
          col.set(p.color(t));
          for (let segment = 0; segment <= RADIAL_SEGMENTS; segment++) {
            const vertex = layer * ROW_SIZE + segment;
            const angle = (segment / RADIAL_SEGMENTS) * Math.PI * 2;
            positions[vertex * 3] = Math.cos(angle) * radius;
            positions[vertex * 3 + 1] = layer * SCALE;
            positions[vertex * 3 + 2] = Math.sin(angle) * radius;
            colors[vertex * 3] = col.r;
            colors[vertex * 3 + 1] = col.g;
            colors[vertex * 3 + 2] = col.b;
          }
        }
        positionAttribute.needsUpdate = true;
        colorAttribute.needsUpdate = true;
        geometry.computeVertexNormals();
        if (hud.current.title) hud.current.title.textContent = `IMPRIMINDO · ${p.name} · PLA · 220 °C · mesa 60 °C`;
        if (hud.current.status) hud.current.status.textContent = "Imprimindo";
      };
      setPiece(0);

      const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%"; camera.aspect = w / h; camera.updateProjectionMatrix(); };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(host);

      let raf = 0, last = performance.now(), visible = true, clock = 0;
      let fpsAcc = 0, fpsFrames = 0, slowFor = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const raw = (now - last) / 1000; last = now;
        const dt = Math.min(raw, 0.05); clock += dt;
        // Troca para SVG se a média ficar abaixo de 30 fps por 3 s
        fpsAcc += raw; fpsFrames++;
        if (fpsAcc >= 1) { const fps = fpsFrames / fpsAcc; slowFor = fps < 30 ? slowFor + fpsAcc : 0; fpsAcc = 0; fpsFrames = 0; if (slowFor >= 3) { setMode("fallback"); cancelAnimationFrame(raf); return; } }

        const p = PIECES[pieceIdx]!;
        if (phase === "print") elapsed = Math.min(DURATION, elapsed + dt);
        const progress = elapsed / DURATION;
        const exact = progress * LAYERS;
        const done = Math.floor(exact);
        const visibleLayers = Math.min(LAYERS, Math.ceil(exact));
        const topLayer = visibleLayers;
        const topProgress = Math.min(LAYERS, exact);
        const topRadius = p.radius(topProgress / LAYERS);
        col.set(p.color(topProgress / LAYERS));
        activeFilamentColor.set(p.color(topProgress / LAYERS)).lerp(white, 0.12);
        movingFilamentMaterial.color.copy(activeFilamentColor);
        extrusionMaterial.color.copy(activeFilamentColor);
        for (let segment = 0; segment <= RADIAL_SEGMENTS; segment++) {
          const vertex = topLayer * ROW_SIZE + segment;
          const angle = (segment / RADIAL_SEGMENTS) * Math.PI * 2;
          positions[vertex * 3] = Math.cos(angle) * topRadius;
          positions[vertex * 3 + 1] = topProgress * SCALE;
          positions[vertex * 3 + 2] = Math.sin(angle) * topRadius;
          colors[vertex * 3] = col.r;
          colors[vertex * 3 + 1] = col.g;
          colors[vertex * 3 + 2] = col.b;
        }
        positionAttribute.needsUpdate = true;
        colorAttribute.needsUpdate = true;
        geometry.computeVertexNormals();
        geometry.setDrawRange(0, visibleLayers * RADIAL_SEGMENTS * 6);
        while (used.length < visibleLayers) used.push(p.color(used.length / LAYERS));

        const topY = Math.min(LAYERS, exact) * SCALE + 0.45;
        const rad = p.radius(Math.min(1, progress));
        const printAngle = clock * 1.5;
        const x = phase === "print" ? Math.cos(printAngle) * rad : 0;
        const z = phase === "print" ? Math.sin(printAngle) * rad : 0;
        gantry.position.set(0, topY + 0.1, z);
        carriage.position.set(x, 0, 0);
        bearingBlocks.forEach((bearing) => { bearing.position.z = -z; });
        supportArms.forEach((arm) => {
          arm.position.z = -z / 2;
          arm.scale.z = Math.max(Math.abs(z), 0.01);
        });
        feederInlet.localToWorld(feedHeadEnd.set(0, 0.065, 0));
        movingFeedCurve.v2.set(feedHeadEnd.x + 0.12, Math.max(frameHeight - 0.85, gantry.position.y + 0.2), feedHeadEnd.z);
        movingFeedCurve.v3.copy(feedHeadEnd);
        for (let pointIndex = 0; pointIndex <= FEED_SEGMENTS; pointIndex++) {
          movingFeedCurve.getPoint(pointIndex / FEED_SEGMENTS, movingFeedPoints[pointIndex]!);
        }
        for (let segmentIndex = 0; segmentIndex < FEED_SEGMENTS; segmentIndex++) {
          const start = movingFeedPoints[segmentIndex]!;
          const end = movingFeedPoints[segmentIndex + 1]!;
          const direction = feedDirection.subVectors(end, start);
          const segmentLength = direction.length();
          const segment = movingTubeSegments[segmentIndex]!;
          segment.position.copy(start).add(end).multiplyScalar(0.5);
          segment.quaternion.setFromUnitVectors(up, direction.normalize());
          segment.scale.y = segmentLength * 1.04;
          const filamentSegment = movingFilamentSegments[segmentIndex]!;
          filamentSegment.position.copy(segment.position);
          filamentSegment.quaternion.copy(segment.quaternion);
          filamentSegment.scale.y = segmentLength * 1.04;
        }

        if (phase === "print" && elapsed >= DURATION) { phase = "done"; phaseT = 0; if (hud.current.status) hud.current.status.textContent = "Concluído"; }
        else if (phase === "done") { phaseT += dt; if (phaseT > 1.6) { phase = "fade"; phaseT = 0; pieceMat.transparent = true; pieceMat.needsUpdate = true; } }
        else if (phase === "fade") { phaseT += dt; pieceMat.opacity = Math.max(0, 1 - phaseT / 0.5); if (phaseT > 0.5) setPiece((pieceIdx + 1) % PIECES.length); }

        extrusion.visible = phase === "print" && topProgress > 0;
        if (extrusion.visible) {
          nozzle.localToWorld(extrusionEnd.set(0, 0.09, 0));
          extrusionStart.set(extrusionEnd.x, topProgress * SCALE, extrusionEnd.z);
          extrusionDirection.subVectors(extrusionEnd, extrusionStart);
          const extrusionLength = extrusionDirection.length();
          extrusion.position.copy(extrusionStart).add(extrusionEnd).multiplyScalar(0.5);
          extrusion.quaternion.setFromUnitVectors(up, extrusionDirection.normalize());
          extrusion.scale.y = extrusionLength;
        }

        const h = hud.current;
        if (h.layer) h.layer.textContent = `${pad(Math.min(LAYERS, done), 3)} / ${LAYERS}`;
        if (h.height) h.height.textContent = `${(Math.min(LAYERS, done) * LAYER_H).toFixed(2).replace(".", ",")} mm`;
        const secs = progress * 47 * 60; // tempo "real" equivalente de impressão
        if (h.time) h.time.textContent = `${pad(secs / 3600)}:${pad((secs / 60) % 60)}:${pad(secs % 60)}`;
        if (h.bar) { h.bar.style.width = `${progress * 100}%`; const stops = used.filter((_, k) => k % 12 === 0); h.bar.style.background = stops.length > 1 ? `linear-gradient(90deg, ${stops.join(",")})` : (stops[0] ?? "transparent"); }

        const orbit = Math.sin(clock * 0.25) * (3 * Math.PI / 180);
        camera.position.set(0.95 + Math.sin(orbit) * 12, 5.7, Math.cos(orbit) * 12);
        camera.lookAt(0.95, 1.85, 0);
        renderer.render(scene, camera);
      };
      const play = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      const pause = () => { cancelAnimationFrame(raf); raf = 0; };
      const vio = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) play(); else pause(); });
      vio.observe(el!);
      const onVis = () => (document.hidden ? pause() : play());
      document.addEventListener("visibilitychange", onVis);
      play();
      (el as HTMLElement).dataset["sceneReady"] = "true";

      return () => {
        pause(); vio.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", onVis);
        scene.traverse((o) => { const m = o as import("three").Mesh; m.geometry?.dispose(); const mat = m.material; if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose(); });
        renderer.dispose(); renderer.domElement.remove();
      };
    }
    return () => { cancelled = true; io.disconnect(); cleanup?.(); };
  }, []);

  useEffect(() => { if (mode === "fallback") canvasHost.current?.replaceChildren(); }, [mode]);

  return (
    <div ref={wrap} className="overflow-hidden rounded-[var(--radius)] border border-aco-400/30 bg-petroleo-950">
      <div className="flex items-center gap-2 border-b border-aco-400/25 px-4 py-3 font-mono text-[11px] tracking-wider text-azul-claro">
        <span className="size-2 rounded-full bg-ouro-300" aria-hidden="true" />
        <span ref={(n) => { hud.current.title = n; }} className="truncate">IMPRIMINDO · Vaso degradê · PLA · 220 °C · mesa 60 °C</span>
      </div>
      <p className="sr-only">Animação de uma impressora 3D construindo um vaso camada por camada.</p>
      <div className="relative aspect-[5/4]">
        <div ref={canvasHost} className="absolute inset-0" />
        {mode === "fallback" && <div className="absolute inset-0 p-6"><Fallback /></div>}
        {mode === "loading" && <div className="absolute inset-0 animate-pulse bg-petroleo-900/40" />}
      </div>
      <div className="grid grid-cols-3 gap-px border-t border-aco-400/25 bg-aco-400/20 font-mono text-[11px] text-azul-claro">
        {([["Camada", "layer", mode === "fallback" ? "096 / 96" : "000 / 96"], ["Altura", "height", mode === "fallback" ? "19,20 mm" : "0,00 mm"], ["Tempo", "time", mode === "fallback" ? "00:47:00" : "00:00:00"]] as const).map(([label, key, init]) => (
          <div key={key} className="bg-petroleo-950 px-4 py-3">
            <div className="text-aco-400">{label}</div>
            <span ref={(n) => { hud.current[key] = n; }} className="text-sm text-fundo-claro tabular-nums">{init}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-petroleo-900">
          <div ref={(n) => { hud.current.bar = n; }} className="h-full rounded-full" style={{ width: mode === "fallback" ? "100%" : "0%", background: mode === "fallback" ? "linear-gradient(90deg,#2F6FB0,#3AA6A0,#B8A277)" : undefined }} />
        </div>
        <span ref={(n) => { hud.current.status = n; }} className="font-mono text-[11px] uppercase tracking-wider text-azul-claro">{mode === "fallback" ? "Concluído" : "Imprimindo"}</span>
      </div>
    </div>
  );
}
