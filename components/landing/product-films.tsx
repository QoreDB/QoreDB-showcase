import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { type DemoFilmKey, getDemoFilms } from "@/lib/demo-films";
import { FilmPlayer } from "./film-player";
import "./demo.css";

export async function ProductFilms({
  locale,
  films,
}: {
  locale: string;
  films: readonly DemoFilmKey[];
}) {
  const { t } = await getTranslation(locale, "common");
  return (
    <FilmPlayer
      films={getDemoFilms(films, t)}
      labels={{
        films: t("home.demo.title"),
        play: t("home.demo.play"),
        loading: t("home.demo.loading"),
        error: t("home.demo.error"),
        retry: t("home.demo.retry"),
        open: t("home.demo.open"),
      }}
    />
  );
}

export async function ProductDemo({ locale }: { locale: string }) {
  const { t } = await getTranslation(locale, "common");
  return (
    <section
      id="preview"
      className="q-demo"
      aria-labelledby="product-demo-title"
    >
      <h3 id="product-demo-title">{t("home.demo.title")}</h3>
      <ProductFilms
        locale={locale}
        films={["query", "sandbox", "production", "schema"]}
      />
    </section>
  );
}
