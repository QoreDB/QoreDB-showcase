import {
  Compass,
  GitBranch,
  Layers,
  type LucideIcon,
  Scale,
  ShieldCheck,
  Sparkles,
  Table2,
} from "lucide-react";
import Image from "next/image";
import { getPostDatabases, getTopicIds } from "@/lib/blog-topics";
import { getDatabase } from "@/lib/databases";
import { urlForImage } from "@/lib/sanity/image";
import type { PostDocument } from "@/types/posts";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Architecture: Layers,
  "Open Source": GitBranch,
  Produit: Table2,
  Security: ShieldCheck,
  Updates: Sparkles,
  Vision: Compass,
};

const MAX_LOGOS = 3;

export function ArticleCover({
  post,
  category,
  large = false,
  priority = false,
  sizes,
}: {
  post: PostDocument;
  category?: string;
  large?: boolean;
  priority?: boolean;
  sizes: string;
}) {
  if (post.mainImage) {
    return (
      <Image
        src={urlForImage(post.mainImage).url()}
        alt=""
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    );
  }

  const databases = getPostDatabases(post)
    .flatMap((slug) => getDatabase(slug) ?? [])
    .slice(0, MAX_LOGOS);
  const Icon = getTopicIds(post).includes("client-choice")
    ? Scale
    : (CATEGORY_ICONS[category ?? ""] ?? Table2);
  const size = large ? 48 : 28;

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-(--q-bg-2)"
    >
      <div
        className={`absolute inset-0 bg-[linear-gradient(var(--q-border)_1px,transparent_1px),linear-gradient(90deg,var(--q-border)_1px,transparent_1px)] opacity-60 [mask-image:radial-gradient(closest-side,#000,transparent)] ${
          large ? "bg-size-[96px_48px]" : "bg-size-[56px_28px]"
        } bg-center`}
      />
      <div
        className={`relative flex items-center rounded-md bg-(--q-bg-1) shadow-[inset_0_0_0_2px_var(--q-accent)] ${
          large ? "gap-6 px-8 py-6" : "gap-3.5 px-4 py-3"
        }`}
      >
        {databases.length > 0 ? (
          databases.map((database) => (
            <Image
              key={database.slug}
              src={database.image}
              alt=""
              width={size}
              height={size}
              sizes={`${size}px`}
              className="object-contain"
              style={{ width: size, height: size }}
            />
          ))
        ) : (
          <Icon
            className="text-(--q-accent-strong)"
            style={{ width: size, height: size }}
            strokeWidth={1.5}
          />
        )}
        <span className="absolute -right-1 -bottom-1 size-2.5 rounded-xs bg-(--q-accent) ring-2 ring-(--q-bg-2)" />
      </div>
    </div>
  );
}
