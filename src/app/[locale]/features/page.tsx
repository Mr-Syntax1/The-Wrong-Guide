import { Metadata } from "next";
import { Features } from "@/components/sections";
import { getGameConfig } from "@/config/game";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/config/seo";
import { getTranslations } from "next-intl/server";

export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const navT = await getTranslations({ locale, namespace: "nav" });
  const metaT = await getTranslations({ locale, namespace: "meta" });

  return pageMetadata({
    locale,
    path: "/features",
    title: navT("features"),
    description: metaT("features"),
  });
}

export default async function FeaturesPage({ params }: Props) {
  const { locale } = await params;
  const featuresT = await getTranslations({ locale, namespace: "features" });
  const gameConfig = getGameConfig(locale);

  return (
    <>
      <h1 className="sr-only">{featuresT("heading")}</h1>
      <Features features={gameConfig.features} coreDesign={gameConfig.coreDesign} />
      <section className="py-16" aria-labelledby="cta-heading">
        <div className="container-custom text-center">
          <h2 id="cta-heading" className="font-display font-bold text-3xl md:text-4xl text-fg-primary mb-6">
            Experience It Yourself
          </h2>
          <p className="text-fg-secondary text-lg mb-8 max-w-2xl mx-auto">
            No hand-holding. No false safety. Only the guide.
          </p>
          <a href={siteConfig.steamUrl} target="_blank" rel="noopener noreferrer">
            <button type="button" className="inline-flex items-center gap-2 px-8 py-4 rounded-base bg-accent-red text-fg-primary font-medium text-lg hover:bg-accent-red-hover transition-colors cursor-pointer">
              WISHLIST ON STEAM
            </button>
          </a>
        </div>
      </section>
    </>
  );
}
