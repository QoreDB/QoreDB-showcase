import type { LucideIcon } from "lucide-react";
import {
  Blocks,
  FileCheck,
  FlaskConical,
  History,
  Layers,
  Network,
  NotebookPen,
  Repeat2,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import type { DemoFilmKey } from "@/lib/demo-films";

export type FeatureTier = "core" | "pro";

export interface FeaturePage {
  slug: string;
  icon: LucideIcon;
  tier: FeatureTier;
  // Capture d'écran optionnelle affichée en tête de page. Ajouter le fichier
  // dans public/images/features/ puis renseigner le chemin ici suffit.
  image?: string;
  // Film affiché à la place de la capture (lib/demo-films.ts).
  film?: DemoFilmKey;
}

// Registre des pages de présentation des fonctionnalités phares.
// Ajouter une entrée ici (+ le bloc i18n `features_pages.<slug>`) suffit à
// publier une nouvelle page et à la référencer sur l'index /features.
export const FEATURE_PAGES: FeaturePage[] = [
  {
    slug: "federation",
    icon: Network,
    tier: "pro",
    image: "/images/features/federation.webp",
  },
  {
    slug: "time-travel",
    icon: History,
    tier: "pro",
    image: "/images/features/time-travel.webp",
  },
  {
    slug: "data-contracts",
    icon: FileCheck,
    tier: "pro",
    image: "/images/features/data-contracts.webp",
  },
  {
    slug: "instant-api",
    icon: Webhook,
    tier: "pro",
    image: "/images/features/instant-api.webp",
  },
  {
    slug: "query-replay",
    icon: Repeat2,
    tier: "pro",
  },
  {
    slug: "sandbox",
    icon: FlaskConical,
    tier: "pro",
    image: "/images/features/sandbox.webp",
    film: "sandbox",
  },
  {
    slug: "migrations",
    icon: Layers,
    tier: "core",
    image: "/images/features/migrations.webp",
  },
  {
    slug: "notebooks",
    icon: NotebookPen,
    tier: "core",
    image: "/images/features/notebooks.webp",
  },
  {
    slug: "production-safety",
    icon: ShieldCheck,
    tier: "core",
    image: "/images/features/query-safety.webp",
    film: "production",
  },
  {
    slug: "plugins",
    icon: Blocks,
    tier: "core",
    image: "/images/features/plugins.webp",
  },
];

export const FEATURE_SLUGS = FEATURE_PAGES.map((feature) => feature.slug);

export function getFeaturePage(slug: string): FeaturePage | undefined {
  return FEATURE_PAGES.find((feature) => feature.slug === slug);
}
