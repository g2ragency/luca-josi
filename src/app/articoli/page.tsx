import type { Metadata } from "next";
import { ArticoliElenco } from "@/components/articoli/ArticoliElenco";
import { PageTitle } from "@/components/PageTitle";
import { articoli, categorie } from "@/content/articoli";

export const metadata: Metadata = { title: "Articoli" };

export default function Articoli() {
  return (
    <>
      <PageTitle>
        Articoli, interviste, partecipazioni TV e talk su politica, media, comunicazione e
        immaginario
      </PageTitle>
      <ArticoliElenco articoli={articoli} categorie={categorie} />
    </>
  );
}
