import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// תצוגה תלת-ממדית של הגיאומטריה האמיתית של נאות ספיר. מטרים. ציר Y הוא גובה.
export type RealItem = { kind: "building" | "tree" | "hydrant" | "lamp" | "fire"; id: string; conflict: boolean };
export type RealModel = {
  buildings: { id: string; polygon: [number, number][]; heightM: number; assumedHeight: boolean }[];
  trees: { id: string; x: number; y: number; diameterM: number; kind: "proposed" | "preserved" }[];
  hydrants: { x: number; y: number }[];
  lamps: { x: number; y: number }[];
  fire: { x: number; y: number; w: number; h: number; angleRad: number }[];
  conflictTreeIds: Set<string>;
};
export type Marker = { x: number; y: number; color: string; label: string };
export type ShadowOverlay = { grid: Uint8Array; n: number; cellM: number } | null;
export type LayerVisibility = { buildings: boolean; trees: boolean; hydrants: boolean; lamps: boolean; fire: boolean; conflictsOnly: boolean };

export function RealSiteScene({ model, layers, shadow, markers = [], heightClass = "h-[60vh] min-h-[360px]" }: { model: RealModel; layers: LayerVisibility; shadow: ShadowOverlay; markers?: Marker[]; heightClass?: string }) {
  const mount = useRef<HTMLDivElement>(null);
  const group = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const el = mount.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      el.textContent = "WebGL לא זמין בדפדפן הזה.";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // הקנבס נמתח לגודל המיכל. בלי זה, בהגדלת תצוגה מעל 100% הקנבס גדל בלולאה בלי סוף.
    Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%" });
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ffffff");
    const camera = new THREE.PerspectiveCamera(40, 1, 1, 2000);
    camera.position.set(260, 220, 260);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 20, 0);
    controls.update();
    scene.add(new THREE.HemisphereLight("#ffffff", "#666666", 1.8));
    const sun = new THREE.DirectionalLight("#ffffff", 1.1);
    sun.position.set(120, 260, 80);
    scene.add(sun);
    scene.add(new THREE.GridHelper(400, 40, "#dddddd", "#f0f0f0"));

    const g = new THREE.Group();
    scene.add(g);
    group.current = g;

    const colorOf = { building: "#6d1a2b", treeP: "#2f6b3a", treeK: "#1f4a28", conflict: "#d7261e", hydrant: "#1d5fa8", lamp: "#111111", fire: "#f5c518" };

    for (const b of model.buildings) {
      const shape = new THREE.Shape(b.polygon.map(([x, y]) => new THREE.Vector2(x, -y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: b.heightM, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorOf.building, transparent: true, opacity: b.assumedHeight ? 0.55 : 0.9 }));
      mesh.userData = { kind: "building", id: b.id };
      mesh.visible = layers.buildings;
      g.add(mesh);
    }

    for (const t of model.trees) {
      const conflict = model.conflictTreeIds.has(t.id);
      const color = conflict ? colorOf.conflict : t.kind === "preserved" ? colorOf.treeK : colorOf.treeP;
      const r = t.diameterM / 2;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshStandardMaterial({ color }));
      crown.position.set(t.x, 3 + r, -t.y);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 3, 6), new THREE.MeshStandardMaterial({ color: "#5a4632" }));
      trunk.position.set(t.x, 1.5, -t.y);
      const tree = new THREE.Group();
      tree.add(crown, trunk);
      tree.userData = { kind: "tree", id: t.id };
      tree.visible = layers.trees && (!layers.conflictsOnly || conflict);
      g.add(tree);
    }

    for (const h of model.hydrants) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 10), new THREE.MeshStandardMaterial({ color: colorOf.hydrant }));
      m.position.set(h.x, 0.7, -h.y);
      m.visible = layers.hydrants;
      g.add(m);
    }

    for (const l of model.lamps) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6, 6), new THREE.MeshStandardMaterial({ color: colorOf.lamp }));
      m.position.set(l.x, 3, -l.y);
      m.visible = layers.lamps && !layers.conflictsOnly;
      g.add(m);
    }

    for (const f of model.fire) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(f.w, f.h), new THREE.MeshStandardMaterial({ color: colorOf.fire, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.rotation.z = f.angleRad;
      m.position.set(f.x, 0.05, -f.y);
      m.visible = layers.fire && !layers.conflictsOnly;
      g.add(m);
    }

    for (const mk of markers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 10), new THREE.MeshStandardMaterial({ color: mk.color, emissive: mk.color, emissiveIntensity: 0.25 }));
      cone.rotation.x = Math.PI;
      cone.position.set(mk.x, 9, -mk.y);
      cone.userData = { kind: "marker" };
      g.add(cone);
      const base = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.8, 24), new THREE.MeshBasicMaterial({ color: mk.color, side: THREE.DoubleSide }));
      base.rotation.x = -Math.PI / 2;
      base.position.set(mk.x, 0.08, -mk.y);
      g.add(base);
    }

    if (shadow) {
      const data = new Uint8Array(shadow.n * shadow.n * 4);
      for (let k = 0; k < shadow.n * shadow.n; k++) {
        const i = k % shadow.n;
        const j = Math.floor(k / shadow.n);
        // שורה j של המפה היא צפון-דרום: מיפוי לציר z של הסצנה (z = -y)
        const src = (shadow.n - 1 - j) * shadow.n + i;
        data[k * 4] = 20;
        data[k * 4 + 1] = 20;
        data[k * 4 + 2] = 30;
        data[k * 4 + 3] = shadow.grid[src] ? 110 : 0;
      }
      const tex = new THREE.DataTexture(data, shadow.n, shadow.n, THREE.RGBAFormat);
      tex.needsUpdate = true;
      const size = shadow.n * shadow.cellM;
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = 0.03;
      scene.add(plane);
    }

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
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      group.current = null;
    };
    // הסצנה נבנית פעם אחת; שינוי שכבות מטופל בנפרד
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, shadow, markers]);

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    for (const obj of g.children) {
      const kind = obj.userData.kind as string | undefined;
      if (kind === "building") obj.visible = layers.buildings;
      if (kind === "tree") obj.visible = layers.trees && (!layers.conflictsOnly || model.conflictTreeIds.has(obj.userData.id));
    }
  }, [layers, model]);

  return <div ref={mount} className={`${heightClass} w-full overflow-hidden border border-[var(--color-line)]`} role="img" aria-label="תצוגה תלת-ממדית של נאות ספיר" />;
}
