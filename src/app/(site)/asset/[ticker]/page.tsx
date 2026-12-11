import type { Metadata } from "next";
import { AssetClient } from "@/components/AssetClient";

export const metadata: Metadata = {
  title: "Актив · AURUM",
};

export default async function AssetPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  return (
    <div style={{ paddingBottom: 90 }}>
      <AssetClient ticker={ticker} />
    </div>
  );
}
