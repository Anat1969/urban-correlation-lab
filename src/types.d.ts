import type { DetailedHTMLProps, HTMLAttributes } from "react";

// כפתור הלוגו A&I מאפליקציית האפליקציות (https://appofapp-gh.vercel.app/ai-menu.js)
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "ai-menu": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { brand?: string; chat?: string; research?: string };
    }
  }
}
