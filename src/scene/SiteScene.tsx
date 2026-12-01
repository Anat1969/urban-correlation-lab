import { useEffect, useRef } from "react";
import * as THREE from "three";
import { LAYERS, SITE_OBJECTS, type LayerId } from "../data/synthetic-site";

export type CameraPreset = "iso" | "top" | "east";
const PRESET_POS: Record<CameraPreset, [number, number, number]> = {
  iso: [38, 30, 42],
  top: [0, 70, 0.01],
  east: [70, 6, 0],
};

export type ViewState = {
  visible: Record<LayerId, boolean>;
  opacity: number;
  sectionY: number | null; // null = ללא חתך
  exploded: boolean;
  selectedId: string | null;
};

type Props = {
  view: ViewState;
  preset?: CameraPreset;
  onSelect: (id: string | null) => void;
  onError: (msg: string) => void;
};

const EXPLODE_STEP = 4; // הזזה תצוגתית בלבד, לא מיקום אמיתי

export function SiteScene({ view, preset = "iso", onSelect, onError }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const engine = useRef<{
    renderer: THREE.WebGLRenderer;
    camera: THREE.PerspectiveCamera;
    meshes: Map<string, { mesh: THREE.Mesh; base: THREE.Vector3; layer: LayerId }>;
  } | null>(null);

  // יצירת הסצנה פעם אחת; התבנית ההתחלתית נקבעת כאן, והשינויים מטופלים בנפרד
  const initialPreset = useRef(preset);
  useEffect(() => {
    const mount = mountRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      onError("WebGL לא זמין בדפדפן הזה. התצוגה התלת-ממדית לא הוצגה.");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // הקנבס נמתח לגודל המיכל. בלי זה, בהגדלת תצוגה מעל 100% הקנבס גדל בלולאה בלי סוף.
    Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%" });
    renderer.localClippingEnabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ffffff");
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
    camera.position.set(...PRESET_POS[initialPreset.current]);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight("#ffffff", "#555555", 1.6));
    const sun = new THREE.DirectionalLight("#ffffff", 1.2);
    sun.position.set(20, 40, 10);
    scene.add(sun);
    scene.add(new THREE.GridHelper(80, 16, "#cccccc", "#eeeeee"));

    const meshes: Map<string, { mesh: THREE.Mesh; base: THREE.Vector3; layer: LayerId }> = new Map();
    for (const obj of SITE_OBJECTS) {
      const color = LAYERS.find((l) => l.id === obj.layer)!.color;
      const geo = new THREE.BoxGeometry(...obj.size);
      const mat = new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.9 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...obj.position);
      mesh.userData.id = obj.id;
      scene.add(mesh);
      meshes.set(obj.id, { mesh, base: mesh.position.clone(), layer: obj.layer });
    }

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects([...meshes.values()].map((m) => m.mesh), false)[0];
      onSelect(hit ? (hit.object.userData.id as string) : null);
    };
    renderer.domElement.addEventListener("click", onClick);

    let frame = 0;
    const loop = () => {
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    loop();

    engine.current = { renderer, camera, meshes };
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      renderer.domElement.removeEventListener("click", onClick);
      renderer.dispose();
      renderer.domElement.remove();
      engine.current = null;
    };
  }, [onSelect, onError]);

  // מיקום מצלמה לפי תבנית; חוזר לתבנית בכל שינוי
  useEffect(() => {
    const eng = engine.current;
    if (!eng) return;
    eng.camera.position.set(...PRESET_POS[preset]);
    eng.camera.lookAt(0, 0, 0);
  }, [preset]);

  // עדכון תצוגה: שכבות, שקיפות, חתך, הזזה, בחירה
  useEffect(() => {
    const eng = engine.current;
    if (!eng) return;
    for (const obj of SITE_OBJECTS) {
      const entry = eng.meshes.get(obj.id)!;
      entry.mesh.visible = view.visible[obj.layer];
      const mat = entry.mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = view.opacity;
      mat.needsUpdate = true;
      mat.emissive.set(view.selectedId === obj.id ? "#f5c518" : "#000000");
      entry.mesh.position.copy(entry.base);
      if (view.exploded) entry.mesh.position.y += EXPLODE_STEP * (LAYERS.findIndex((l) => l.id === obj.layer) + 1) * 0.5;
      mat.clippingPlanes = view.sectionY === null ? [] : [new THREE.Plane(new THREE.Vector3(0, -1, 0), view.sectionY)];
    }
  }, [view]);

  return <div ref={mountRef} className="h-[60vh] min-h-[360px] w-full border border-[var(--color-line)]" aria-label="תצוגה תלת-ממדית של מודל דמה" role="img" />;
}
