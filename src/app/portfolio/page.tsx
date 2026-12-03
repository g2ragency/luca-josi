import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";
import { categorie, progetti } from "@/content/portfolio";

export const metadata: Metadata = { title: "Portfolio" };

export default function Portfolio() {
  return (
    <>
      <PageTitle>
        Programmi televisivi, campagne, eventi e progetti culturali per broadcaster, aziende e
        istituzioni
      </PageTitle>
      <PortfolioGrid progetti={progetti} categorie={categorie} />
    </>
  );
}
