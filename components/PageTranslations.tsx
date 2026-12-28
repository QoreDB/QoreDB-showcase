import type { ReactNode } from "react";
import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import TranslationsProvider from "@/components/TranslationsProvider";
import { normalizeLocale } from "@/lib/locale";
import { pickResources } from "@/lib/translation-resources";

const NAMESPACES = ["common"];

export async function PageTranslations({
  children,
  locale,
  keys,
}: {
  children: ReactNode;
  locale: string;
  keys?: readonly string[];
}) {
  const normalizedLocale = normalizeLocale(locale);
  const { resources } = await getTranslation(normalizedLocale, "common");

  return (
    <TranslationsProvider
      namespaces={NAMESPACES}
      locale={normalizedLocale}
      resources={pickResources(resources, keys)}
    >
      {children}
    </TranslationsProvider>
  );
}
