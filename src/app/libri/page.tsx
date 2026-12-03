import type { Metadata } from "next";
import { LibriGrid } from "@/components/libri/LibriGrid";
import { PageTitle } from "@/components/PageTitle";
import { libri } from "@/content/libri";

export const metadata: Metadata = { title: "Pubblicazioni" };

export default function Libri() {
  return (
    <>
      <PageTitle>
        Dalla comunicazione di TIM alla Venezia del Cinquecento: libri, contributi e altri
        scritti
      </PageTitle>
      <LibriGrid libri={libri} />
    </>
  );
}
