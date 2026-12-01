import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { ROLE, type OptimalObject } from "../data/optimal-model";
import { LAYER_COLOR } from "../data/layer-visual";
import { domainName } from "../data/infra";
import { LayerIcon } from "../components/LayerIcon";
import { tex } from "./textures";

export { LAYER_COLOR };

export type View = "iso" | "top";
export type Palette = "systems" | "real";
const GRAY = new THREE.Color("#b9bcc0");
const WHITE = new THREE.Color("#ffffff");
const CAM: Record<View, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [-46, 38, 58], target: [0, 0, -2] },
  top: { pos: [0, 100, 0.1], target: [0, 0, 0] },
};

// פקדים שהדף מפעיל מבחוץ: סיבוב, זום ואיפוס
export type SceneControls = { rotate: (deg: number) => void; zoom: (factor: number) => void; reset: () => void };

// תוויות קצרות וקבועות שמופיעות על האובייקט עצמו
const LABEL: Record<string, string> = {
  bld: "בניין מגורים, 6 קומות",
  entrance: "כניסה ראשית",
  club: "מועדון לחצר",
  pergola: "פרגולה בשמש",
  shadeCanopy: "קירוי צל",
  waste: "חדר אשפה",
  pickup: "מפרץ פינוי",
  swale: "ערוגת חלחול",
  firePad: "רחבת כיבוי",
  hydrant: "הידרנט",
  crosswalk: "מעבר חציה",
  playground: "מגרש משחקים",
  bench: "ספסל בצל",
  powerCab: "ארון חשמל",
  waterBox: "מד מים",
  waterMain: "מים, עומק 1.3 מ'",
  sewerMain: "ביוב, עומק 2.6 מ'",
  drainPipe: "ניקוז, עומק 1.6 מ'",
  powerLine: "חשמל, עומק 0.7 מ'",
  roadway: "מסעה 7 מ'",
  sidewalk: "מדרכה 6.5 מ'",
  walkPath: "מסלול הליכה מוצל",
  tree12: "עץ רחוב",
  lamp8: "תאורה בין העצים",
  hedge16: "רצועה ירוקה",
  buildLine: "קו בניין",
  propLine: "גבול מגרש",
  court: "חצר",
};
// לאובייקטים ארוכים: איפה לאורך הרחוב לשים את התווית, כדי שלא יתנגשו
const LABEL_X: Record<string, number> = { powerLine: -26, waterMain: -14, drainPipe: 14, sewerMain: 26, roadway: -22, sidewalk: -30, walkPath: 24, buildLine: -30, propLine: 30 };
const DEFAULT_LABELS = ["bld", "entrance", "firePad", "hydrant", "waste", "pickup", "swale", "crosswalk", "playground", "roadway"];

type Entry = { obj: THREE.Object3D; layer: string; mats: THREE.MeshStandardMaterial[]; base: number; target: number; glow: number; underground: boolean; surface: boolean };
type Hover = { id: string; x: number; y: number } | null;

export function OptimalScene({
  objects,
  activeLayers,
  activeObjects,
  view,
  onPick,
  playing = false,
  xray = false,
  labels = true,
  palette = "systems",
  controlRef,
}: {
  objects: OptimalObject[];
  activeLayers: Set<string>;
  activeObjects: Set<string>;
  view: View;
  onPick: (id: string | null) => void;
  playing?: boolean;
  xray?: boolean;
  labels?: boolean;
  // systems: כל תשתית בצבע שלה, וכל השאר באפור שקוף. real: חומרים מציאותיים.
  palette?: Palette;
  controlRef?: MutableRefObject<SceneControls | null>;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<{
    entries: Map<string, Entry>;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    labelObjs: Map<string, CSS2DObject>;
    cars: THREE.Group[];
    carMats: THREE.MeshStandardMaterial[];
    ground: THREE.MeshStandardMaterial;
    scene: THREE.Scene;
    state: { playing: boolean; xray: boolean };
  } | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const [hover, setHover] = useState<Hover>(null);
  const byId = useRef(new Map<string, OptimalObject>());
  byId.current = new Map(objects.map((o) => [o.id, o]));

  useEffect(() => {
    const el = mount.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      el.textContent = "WebGL לא זמין בדפדפן הזה, ולכן המודל לא מוצג.";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // הקנבס נמתח לגודל המיכל. בלי זה, בהגדלת תצוגה מעל 100% הקנבס גדל בלולאה בלי סוף.
    Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%" });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);

    const labelRenderer = new CSS2DRenderer();
    // ב-RTL, אלמנט ממוקם בלי left נצמד לימין, וההזזה של התווית יוצאת מהמסך. לכן המיכל LTR והתוויות עצמן RTL.
    Object.assign(labelRenderer.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none", direction: "ltr" });
    el.appendChild(labelRenderer.domElement);

    const scene = new THREE.Scene();
    scene.background = tex.sky();
    scene.fog = new THREE.Fog("#e8eef2", 110, 220);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 800);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 12;
    controls.maxDistance = 200;

    // שמש מדרום-מערב, בשעת אחר הצהריים: צללים לכיוון צפון-מזרח
    scene.add(new THREE.HemisphereLight("#dfeaf5", "#7a6a55", 1.1));
    const sun = new THREE.DirectionalLight("#fff4e0", 2.4);
    sun.position.set(-40, 60, 45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 45, bottom: -45, near: 1, far: 200 });
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    // קרקע: אדמה מסביב. שקופה כשמציגים את מה שמתחת לקרקע.
    const groundMat = new THREE.MeshStandardMaterial({ map: tex.grass(10, 6), color: "#b9c4a2", transparent: true, roughness: 1 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 90), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -3);
    ground.receiveShadow = true;
    scene.add(ground);
    const soilMat = new THREE.MeshStandardMaterial({ map: tex.soil(6, 1), transparent: true, opacity: 0, depthWrite: false });
    const soil = new THREE.Mesh(new THREE.BoxGeometry(76, 3.4, 38), soilMat);
    soil.position.set(0, -1.75, -3);
    scene.add(soil);

    const entries = new Map<string, Entry>();
    const pickables: THREE.Object3D[] = [];
    const labelObjs = new Map<string, CSS2DObject>();
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, ...p });

    const surfaceMat = (o: OptimalObject, w: number, d: number): THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] => {
      const id = o.id;
      if (id === "bld") {
        const side = std({ map: tex.facade(6, 8) });
        const end = std({ map: tex.facade(6, 4) });
        const roof = std({ map: tex.roof() });
        return [end, end, roof, roof, side, side];
      }
      if (id === "roadway") return std({ map: tex.asphalt(w / 6, d / 6) });
      if (id === "parking") return std({ map: tex.parking(w / 6, 1) });
      if (id === "sidewalk" || id === "farSidewalk") return std({ map: tex.pavers(w / 2, d / 2) });
      if (id === "walkPath") return std({ map: tex.walk(w / 2, 1) });
      if (id === "court") return std({ map: tex.grass(w / 4, d / 4) });
      if (id === "swale") return std({ map: tex.grass(3, 1), color: "#9fc08a" });
      if (id === "firePad") return std({ map: tex.hatch("#d7261e", w / 3, d / 3) });
      if (id === "pickup") return std({ map: tex.hatch("#e0b000", 2, 1) });
      if (id === "crosswalk") return std({ map: tex.zebra() });
      if (id === "playground") return std({ map: tex.rubber(2, 2) });
      if (id.startsWith("hedge") || id === "courtHedge") return std({ map: tex.hedge() });
      if (id === "entrance" || id === "club") return std({ map: tex.glass(), roughness: 0.2, metalness: 0.4 });
      if (id === "pergola" || id === "bench") return std({ map: tex.wood() });
      if (id === "shadeCanopy") return std({ color: "#f1ece0", roughness: 0.95, side: THREE.DoubleSide });
      if (id === "powerCab") return std({ color: "#9aa0a6", metalness: 0.6, roughness: 0.4 });
      if (id === "waste") return std({ color: "#b9b2a6" });
      return std({ color: LAYER_COLOR[o.layer] });
    };

    for (const o of objects) {
      const s = o.shape;
      let obj: THREE.Object3D;
      const mats: THREE.MeshStandardMaterial[] = [];
      let surface = false;
      if (s.kind === "box") {
        const m = surfaceMat(o, s.w, s.d);
        (Array.isArray(m) ? m : [m]).forEach((x) => mats.push(x));
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(s.w, Math.max(s.h, 0.02), s.d), m);
        mesh.position.set(s.x, s.y + s.h / 2, s.z);
        mesh.castShadow = s.h > 0.3;
        mesh.receiveShadow = true;
        surface = s.h < 0.2 && s.y >= 0;
        obj = mesh;
        if (o.id === "bld") {
          const parapet = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.4, 1, s.d + 0.4), std({ color: "#d8d0c2" }));
          parapet.position.set(s.x, s.h + 0.5, s.z);
          parapet.castShadow = true;
          mats.push(parapet.material as THREE.MeshStandardMaterial);
          const g = new THREE.Group();
          g.add(mesh, parapet);
          obj = g;
        }
        if (o.id === "pergola") {
          const g = new THREE.Group();
          g.add(mesh);
          const postM = std({ map: tex.wood() });
          mats.push(postM);
          for (const [dx, dz] of [[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 0.2), postM);
            post.position.set(s.x + dx, 1.4, s.z + dz);
            post.castShadow = true;
            g.add(post);
          }
          obj = g;
        }
        if (o.id === "shadeCanopy") {
          const g = new THREE.Group();
          g.add(mesh);
          const postM = std({ color: "#6b6b6b", metalness: 0.6, roughness: 0.4 });
          mats.push(postM);
          for (const dx of [-5.5, 0, 5.5]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), postM);
            post.position.set(s.x + dx, 1.6, s.z - 1.1);
            g.add(post);
          }
          obj = g;
        }
      } else if (s.kind === "tree") {
        const g = new THREE.Group();
        const bark = std({ color: "#5d4630", roughness: 1 });
        bark.userData.sysShade = 0.55;
        mats.push(bark);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 3.4, 8), bark);
        trunk.position.y = 1.7;
        trunk.castShadow = true;
        g.add(trunk);
        const crown = new THREE.Group();
        const shades = ["#3d6e32", "#4f8240", "#35602c"];
        const blobs: [number, number, number, number][] = [[0, 0, 0, 1], [0.45, 0.25, 0.2, 0.72], [-0.4, 0.15, -0.3, 0.7], [0.1, 0.55, -0.35, 0.62], [-0.2, -0.1, 0.45, 0.66]];
        blobs.forEach(([dx, dy, dz, k], i) => {
          const leaf = std({ color: shades[i % shades.length], flatShading: true, roughness: 0.9 });
          mats.push(leaf);
          const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s.r * k, 1), leaf);
          b.position.set(dx * s.r, dy * s.r, dz * s.r);
          b.castShadow = true;
          crown.add(b);
        });
        crown.position.y = 3.2 + s.r * 0.7;
        crown.scale.y = 0.85;
        crown.userData.sway = Math.random() * Math.PI * 2;
        g.add(crown);
        g.position.set(s.x, 0, s.z);
        obj = g;
      } else if (s.kind === "pole") {
        const g = new THREE.Group();
        if (o.layer === "fire") {
          const red = std({ color: "#c81e1e", roughness: 0.5, metalness: 0.2 });
          mats.push(red);
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.9, 12), red);
          body.position.y = 0.45;
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), red);
          cap.position.y = 0.9;
          const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8), red);
          nozzle.rotation.z = Math.PI / 2;
          nozzle.position.y = 0.6;
          g.add(body, cap, nozzle);
          g.traverse((c) => (c.castShadow = true));
        } else {
          const metal = std({ color: "#3d4247", metalness: 0.7, roughness: 0.35 });
          metal.userData.sysShade = 0.7;
          const lampM = std({ color: "#fff3c8", emissive: "#ffd36a", emissiveIntensity: 0.6 });
          lampM.userData.baseEmissive = 0.6;
          mats.push(metal, lampM);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, s.h, 10), metal);
          pole.position.y = s.h / 2;
          pole.castShadow = true;
          g.add(pole);
          if (s.h > 3) {
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.4), metal);
            arm.position.set(0, s.h - 0.1, 0.65);
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.7), lampM);
            head.position.set(0, s.h - 0.2, 1.3);
            g.add(arm, head);
          } else {
            const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), lampM);
            head.position.y = s.h + 0.1;
            g.add(head);
          }
          g.userData.lamp = lampM;
        }
        g.position.set(s.x, 0, s.z);
        obj = g;
      } else if (s.kind === "pipe" || s.kind === "pipeZ") {
        const flowMap = tex.flow();
        const m = std({ map: flowMap, color: LAYER_COLOR[o.layer], metalness: o.layer === "water" ? 0.3 : 0.1, roughness: 0.45 });
        m.userData.keepMap = true;
        mats.push(m);
        const len = s.kind === "pipe" ? s.x1 - s.x0 : s.z1 - s.z0;
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, len, 16), m);
        if (s.kind === "pipe") {
          mesh.rotation.z = Math.PI / 2;
          mesh.position.set((s.x0 + s.x1) / 2, s.y, s.z);
        } else {
          mesh.rotation.x = Math.PI / 2;
          mesh.position.set(s.x, s.y, (s.z0 + s.z1) / 2);
        }
        mesh.userData.flow = true;
        obj = mesh;
      } else if (s.kind === "lid") {
        const iron = std({ color: "#2f3135", metalness: 0.7, roughness: 0.5 });
        mats.push(iron);
        obj = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 0.06, 20), iron);
        obj.position.set(s.x, 0.15, s.z);
        obj.receiveShadow = true;
      } else {
        const m = std({ map: tex.dash(LAYER_COLOR[o.layer]), alphaTest: 0.1 });
        m.userData.keepMap = true;
        mats.push(m);
        obj = new THREE.Mesh(new THREE.BoxGeometry(s.x1 - s.x0, 0.02, 0.22), m);
        obj.position.set((s.x0 + s.x1) / 2, 0.17, s.z);
      }
      obj.userData.id = o.id;
      obj.traverse((ch) => (ch.userData.id = o.id));
      scene.add(obj);
      pickables.push(obj);
      entries.set(o.id, { obj, layer: o.layer, mats, base: 1, target: 1, glow: 0, underground: !!o.underground, surface });
      // שני מצבי צבע: החומר המציאותי נשמר, וצבע המערכת מחושב מצבע השכבה
      const flat = s.kind === "box" && s.h < 0.2;
      for (const m of mats) {
        m.userData.realColor = m.color.clone();
        m.userData.realMap = m.map;
        const c = new THREE.Color(LAYER_COLOR[o.layer]);
        if (m.userData.sysShade) c.multiplyScalar(m.userData.sysShade);
        else c.lerp(WHITE, flat ? 0.45 : o.id === "bld" ? 0.25 : 0.08);
        m.userData.sysColor = m.userData.keepMap ? m.color.clone() : c;
      }

      // תווית על האובייקט
      if (LABEL[o.id]) {
        const div = document.createElement("div");
        div.textContent = LABEL[o.id];
        div.className = "scene-label";
        Object.assign(div.style, {
          font: "500 11px Rubik, sans-serif",
          padding: "2px 6px",
          background: "rgba(255,255,255,0.82)",
          borderRight: `3px solid ${LAYER_COLOR[o.layer]}`,
          color: "#222",
          whiteSpace: "nowrap",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          transition: "opacity 300ms",
          left: "0",
          top: "0",
          direction: "rtl",
        });
        const box = new THREE.Box3().setFromObject(obj);
        const c = box.getCenter(new THREE.Vector3());
        const lbl = new CSS2DObject(div);
        lbl.position.set(LABEL_X[o.id] ?? c.x, o.underground ? c.y : box.max.y + 0.8, c.z);
        lbl.visible = false;
        scene.add(lbl);
        labelObjs.set(o.id, lbl);
      }
    }

    // תנועה ברחוב: מכוניות סכמטיות בשני הנתיבים (המחשה, לא נתון)
    const cars: THREE.Group[] = [];
    const carMats: THREE.MeshStandardMaterial[] = [];
    const carColors = ["#9b2c2c", "#e8e8e8", "#2c4f7c", "#3a3a3a"];
    [[8, 1], [11, -1], [8, 1], [11, -1]].forEach(([z, dir], i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1, 1.8), new THREE.MeshStandardMaterial({ color: carColors[i], metalness: 0.5, roughness: 0.35 }));
      body.position.y = 0.7;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 1.6), new THREE.MeshStandardMaterial({ map: tex.glass(), roughness: 0.2 }));
      cab.position.set(-0.2, 1.5, 0);
      g.add(body, cab);
      for (const mm of [body.material, cab.material] as THREE.MeshStandardMaterial[]) {
        mm.transparent = true;
        mm.userData.realColor = mm.color.clone();
        mm.userData.realMap = mm.map;
        carMats.push(mm);
      }
      g.traverse((c) => (c.castShadow = true));
      g.position.set(-30 + i * 19, 0, z);
      g.userData = { dir, speed: 5 + i };
      if (dir < 0) g.rotation.y = Math.PI;
      scene.add(g);
      cars.push(g);
    });

    api.current = { entries, camera, controls, labelObjs, cars, carMats, ground: groundMat, scene, state: { playing, xray } };

    const ray = new THREE.Raycaster();
    const visibleHit = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      // רכיב שקוף לא נבחר, כדי שהלחיצה תעבור אל מה שמודגש
      return ray.intersectObjects(pickables, true).find((h) => {
        const m = (h.object as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[];
        const mm = Array.isArray(m) ? m[0] : m;
        return mm && mm.opacity > 0.3 && h.object.userData.id;
      });
    };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      const hit = visibleHit(e);
      pickRef.current(hit ? (hit.object.userData.id as string) : null);
    };
    let lastMove = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 50 || e.buttons) return;
      lastMove = now;
      const hit = visibleHit(e);
      const r = el.getBoundingClientRect();
      setHover(hit ? { id: hit.object.userData.id as string, x: e.clientX - r.left, y: e.clientY - r.top } : null);
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    };
    const onLeave = () => setHover(null);
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      labelRenderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const clock = new THREE.Clock();
    let frame = 0;
    const loop = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const st = api.current?.state;
      // מעבר רך בין מצבי הדגשה
      for (const e of entries.values()) {
        const xrayFade = st?.xray && e.surface ? 0.25 : 1;
        const goal = e.target * xrayFade;
        for (const m of e.mats) {
          m.opacity += (goal - m.opacity) * Math.min(1, dt * 8);
          m.emissiveIntensity += ((m.userData.baseEmissive ?? 0) + e.glow - m.emissiveIntensity) * Math.min(1, dt * 8);
          m.depthWrite = m.opacity > 0.6;
        }
      }
      groundMat.opacity += ((st?.xray ? 0.2 : 1) - groundMat.opacity) * Math.min(1, dt * 6);
      groundMat.depthWrite = groundMat.opacity > 0.6;
      soilMat.opacity += ((st?.xray ? 0.18 : 0) - soilMat.opacity) * Math.min(1, dt * 6);
      if (st?.playing) {
        // זרימה בצינורות
        const flow = tex.flow();
        flow.offset.x -= dt * 0.6;
        // רוח בעצים
        scene.traverse((o) => {
          if (o.userData.sway !== undefined) {
            o.rotation.z = Math.sin(t * 1.3 + o.userData.sway) * 0.04;
            o.rotation.x = Math.cos(t * 1.1 + o.userData.sway) * 0.03;
            const k = 1 + Math.sin(t * 0.5 + o.userData.sway) * 0.03;
            o.scale.set(k, 0.85 * k, k);
          }
          if (o.userData.lamp) (o.userData.lamp as THREE.MeshStandardMaterial).userData.baseEmissive = 0.5 + Math.sin(t * 2) * 0.25;
        });
        // זרם חשמל
        const power = entries.get("powerLine");
        if (power) {
          power.mats[0].emissive.set(LAYER_COLOR.power);
          power.mats[0].userData.baseEmissive = 0.3 + 0.3 * Math.abs(Math.sin(t * 4));
        }
        for (const c of cars) {
          c.position.x += c.userData.dir * c.userData.speed * dt;
          if (c.position.x > 40) c.position.x = -40;
          if (c.position.x < -40) c.position.x = 40;
        }
      }
      for (const c of cars) c.visible = !st?.xray;
      controls.update();
      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      labelRenderer.domElement.remove();
      api.current = null;
    };
    // הסצנה נבנית פעם אחת לכל רשימת רכיבים
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objects]);

  // הדגשה: יעד שקיפות וזוהר, המעבר עצמו מונפש בלולאה
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const any = activeLayers.size > 0 || activeObjects.size > 0;
    let undergroundActive = false;
    for (const [id, e] of a.entries) {
      const on = activeObjects.size > 0 ? activeObjects.has(id) : activeLayers.has(e.layer);
      e.target = !any ? 1 : on ? 1 : 0.14;
      // צבע: בתצוגת מערכות, מה שלא נבחר הופך לאפור שקוף. בתצוגה מציאותית, החומר המקורי.
      for (const m of e.mats) {
        const sys = palette === "systems";
        const wantMap = sys && !m.userData.keepMap ? null : (m.userData.realMap ?? null);
        if (m.map !== wantMap) {
          m.map = wantMap;
          m.needsUpdate = true;
        }
        const base: THREE.Color = sys ? m.userData.sysColor : m.userData.realColor;
        if (base) m.color.copy(any && !on && sys ? GRAY : base);
      }
      // רכיב שקוף לא מטיל צל: בלי זה, הבניין הדהוי משאיר מלבן כהה על הקרקע
      e.obj.traverse((c) => {
        if (c.userData.castShadow0 === undefined) c.userData.castShadow0 = c.castShadow;
        c.castShadow = c.userData.castShadow0 && e.target > 0.5;
      });
      e.glow = any && on ? 0.35 : 0;
      for (const m of e.mats) if (any && on) m.emissive.set(LAYER_COLOR[e.layer]);
      if (any && on && e.underground) undergroundActive = true;
    }
    // שכבה תת-קרקעית שנבחרה פותחת את הקרקע לבד
    a.state.xray = xray || undergroundActive;
    // תוויות: של מה שנבחר, ואם לא נבחר דבר, תוויות הבסיס
    for (const [id, l] of a.labelObjs) {
      const e = a.entries.get(id)!;
      const on = activeObjects.size > 0 ? activeObjects.has(id) : activeLayers.has(e.layer);
      l.visible = labels && (any ? on : DEFAULT_LABELS.includes(id) || (a.state.xray && e.underground));
    }
    // סביבה: בתצוגת מערכות רקע ניטרלי, קרקע ומכוניות באפור שקוף
    const sys = palette === "systems";
    a.scene.background = sys ? new THREE.Color("#f4f5f6") : tex.sky();
    a.scene.fog = sys ? null : new THREE.Fog("#e8eef2", 110, 220);
    a.ground.map = sys ? null : tex.grass(10, 6);
    a.ground.color.set(sys ? "#e2e4e7" : "#b9c4a2");
    a.ground.needsUpdate = true;
    for (const m of a.carMats) {
      m.color.copy(sys ? GRAY : m.userData.realColor);
      m.map = sys ? null : m.userData.realMap;
      m.opacity = sys ? 0.45 : 1;
      m.needsUpdate = true;
    }
  }, [activeLayers, activeObjects, xray, labels, palette]);

  useEffect(() => {
    if (api.current) api.current.state.playing = playing;
  }, [playing]);

  // מבט: מיקום המצלמה
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const c = CAM[view];
    a.camera.position.set(...c.pos);
    a.controls.target.set(...c.target);
    a.controls.update();
  }, [view]);

  // פקדים חיצוניים
  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = {
      rotate: (deg) => {
        const a = api.current;
        if (!a) return;
        const off = a.camera.position.clone().sub(a.controls.target);
        off.applyAxisAngle(new THREE.Vector3(0, 1, 0), (deg * Math.PI) / 180);
        a.camera.position.copy(a.controls.target).add(off);
        a.controls.update();
      },
      zoom: (f) => {
        const a = api.current;
        if (!a) return;
        const off = a.camera.position.clone().sub(a.controls.target).multiplyScalar(f);
        const len = Math.min(Math.max(off.length(), a.controls.minDistance), a.controls.maxDistance);
        a.camera.position.copy(a.controls.target).add(off.setLength(len));
        a.controls.update();
      },
      reset: () => {
        const a = api.current;
        if (!a) return;
        const c = CAM[view];
        a.camera.position.set(...c.pos);
        a.controls.target.set(...c.target);
        a.controls.update();
      },
    };
  }, [controlRef, view]);

  const h = hover ? byId.current.get(hover.id) : null;
  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mount} className="h-full w-full" role="img" aria-label="מודל תלת-ממדי של המצב האופטימלי: בניין, חצר ורחוב, עם 16 התשתיות" />
      {h && hover && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 w-64 space-y-1 bg-white/95 p-3 text-right text-xs shadow-lg"
          style={{ left: Math.min(hover.x + 14, (mount.current?.clientWidth ?? 400) - 270), top: Math.max(hover.y - 10, 4), borderRight: `4px solid ${LAYER_COLOR[h.layer]}` }}
        >
          <p className="text-sm font-bold">{h.label}</p>
          <p className="flex items-center gap-1 text-[var(--gray-5)]">
            <LayerIcon id={h.layer} size={14} />
            שכבה: {domainName(h.layer)}
            {h.underground && <span> · מתחת לקרקע</span>}
          </p>
          <p>{ROLE[h.layer]}</p>
          <p className="text-[var(--gray-4)]">לחיצה בוחרת את הרכיב ומציגה את ההנחיות שלו.</p>
        </div>
      )}
    </div>
  );
}
