import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { OptimalObject } from "../data/optimal-model";

// צבע לכל שכבה: גוון אחד לשכבה, באותה משפחה של הקטגוריה (infra-visual).
export const LAYER_COLOR: Record<string, string> = {
  arch: "#6d1a2b",
  plan: "#a04a5c",
  prop: "#c98a96",
  lic: "#d9b3ba",
  land: "#2f6b3a",
  env: "#7aa36b",
  roads: "#3a3a3a",
  fire: "#d7261e",
  sanit: "#7a6a55",
  maint: "#5c5c5c",
  drain: "#4f9ad0",
  water: "#1d5fa8",
  sewer: "#5b3f8c",
  light: "#d4a017",
  power: "#e07b00",
  edu: "#2a8a8a",
};

export type View = "iso" | "top";
const CAM: Record<View, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [-48, 46, 62], target: [0, 0, -2] },
  top: { pos: [0, 105, 0.1], target: [0, 0, 0] },
};

type Entry = { obj: THREE.Object3D; layer: string; mats: THREE.MeshStandardMaterial[]; base: number };

export function OptimalScene({
  objects,
  activeLayers,
  activeObjects,
  view,
  onPick,
}: {
  objects: OptimalObject[];
  activeLayers: Set<string>;
  activeObjects: Set<string>;
  view: View;
  onPick: (id: string | null) => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<{ entries: Map<string, Entry>; camera: THREE.PerspectiveCamera; controls: OrbitControls } | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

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
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ffffff");
    const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 800);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    scene.add(new THREE.HemisphereLight("#ffffff", "#8a8a8a", 1.7));
    const sun = new THREE.DirectionalLight("#ffffff", 1.2);
    sun.position.set(-30, 80, 60);
    scene.add(sun);

    // קרקע שקופה למחצה: הצנרת מתחתיה נראית
    const groundMat = new THREE.MeshStandardMaterial({ color: "#efe9dc", transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 44), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.01, -3);
    scene.add(ground);

    const entries = new Map<string, Entry>();
    const pickables: THREE.Object3D[] = [];
    const mat = (color: string, opacity = 1) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, emissive: color, emissiveIntensity: 0 });

    for (const o of objects) {
      const c = LAYER_COLOR[o.layer] ?? "#888888";
      const s = o.shape;
      let obj: THREE.Object3D;
      const mats: THREE.MeshStandardMaterial[] = [];
      let base = 1;
      if (s.kind === "box") {
        base = s.h < 0.2 ? 0.85 : o.id === "bld" ? 0.82 : 1;
        const m = mat(c, base);
        mats.push(m);
        obj = new THREE.Mesh(new THREE.BoxGeometry(s.w, Math.max(s.h, 0.02), s.d), m);
        obj.position.set(s.x, s.y + s.h / 2, s.z);
      } else if (s.kind === "tree") {
        const g = new THREE.Group();
        const crown = mat(c, 0.9);
        const trunk = mat("#5a4632");
        mats.push(crown, trunk);
        base = 0.9;
        const cr = new THREE.Mesh(new THREE.SphereGeometry(s.r, 16, 10), crown);
        cr.scale.y = 0.7;
        cr.position.y = 3 + s.r * 0.7;
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 3.2, 8), trunk);
        tr.position.y = 1.6;
        g.add(cr, tr);
        g.position.set(s.x, 0, s.z);
        obj = g;
      } else if (s.kind === "pole") {
        const g = new THREE.Group();
        const m = mat(c);
        mats.push(m);
        const radius = o.layer === "fire" ? 0.35 : 0.12;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, s.h, 10), m);
        p.position.y = s.h / 2;
        g.add(p);
        if (o.layer === "light") {
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.4), m);
          head.position.set(0, s.h, 0.3);
          g.add(head);
        }
        g.position.set(s.x, 0, s.z);
        obj = g;
      } else if (s.kind === "pipe" || s.kind === "pipeZ") {
        const m = mat(c);
        mats.push(m);
        const len = s.kind === "pipe" ? s.x1 - s.x0 : s.z1 - s.z0;
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, len, 12), m);
        if (s.kind === "pipe") {
          mesh.rotation.z = Math.PI / 2;
          mesh.position.set((s.x0 + s.x1) / 2, s.y, s.z);
        } else {
          mesh.rotation.x = Math.PI / 2;
          mesh.position.set(s.x, s.y, (s.z0 + s.z1) / 2);
        }
        obj = mesh;
      } else if (s.kind === "lid") {
        const m = mat(c);
        mats.push(m);
        obj = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 0.1, 18), m);
        obj.position.set(s.x, 0.14, s.z);
      } else {
        const m = mat(c);
        mats.push(m);
        obj = new THREE.Mesh(new THREE.BoxGeometry(s.x1 - s.x0, 0.05, 0.18), m);
        obj.position.set((s.x0 + s.x1) / 2, 0.16, s.z);
      }
      obj.userData.id = o.id;
      obj.traverse((ch) => (ch.userData.id = o.id));
      scene.add(obj);
      pickables.push(obj);
      entries.set(o.id, { obj, layer: o.layer, mats, base });
    }

    api.current = { entries, camera, controls };

    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      // רכיב שקוף (לא בהדגשה) לא נבחר, כדי שהלחיצה תעבור אל מה שמודגש
      const hit = ray
        .intersectObjects(pickables, true)
        .find((h) => ((h.object as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity > 0.3);
      pickRef.current(hit ? (hit.object.userData.id as string) : null);
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    let frame = 0;
    const loop = () => {
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
  }, [objects]);

  // הדגשה: מה שנבחר מלא ובולט, השאר שקוף
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const any = activeLayers.size > 0 || activeObjects.size > 0;
    for (const [id, e] of a.entries) {
      const on = activeObjects.size > 0 ? activeObjects.has(id) : activeLayers.has(e.layer);
      for (const m of e.mats) {
        m.opacity = !any ? e.base : on ? 1 : 0.1;
        m.emissiveIntensity = any && on ? 0.35 : 0;
        m.depthWrite = !any || on;
      }
    }
  }, [activeLayers, activeObjects]);

  // מבט: מיקום המצלמה
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const c = CAM[view];
    a.camera.position.set(...c.pos);
    a.controls.target.set(...c.target);
    a.controls.update();
  }, [view]);

  return <div ref={mount} className="h-full w-full overflow-hidden" role="img" aria-label="מודל תלת-ממדי של המצב האופטימלי: בניין, חצר ורחוב, עם 16 התשתיות" />;
}
