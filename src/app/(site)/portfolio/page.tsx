import { redirect } from "next/navigation";
import { PortfolioClient } from "@/components/PortfolioClient";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div style={{ paddingTop: 140, paddingBottom: 40 }}>
      <div className="shell" style={{ marginBottom: 26 }}>
        <span className="eyebrow">MY PORTFOLIO</span>
        <h1 style={{ fontSize: "clamp(34px, 4vw, 52px)", letterSpacing: "-0.045em", marginTop: 12, fontWeight: 560 }}>
          Портфель <em className="serif gold">трейдера</em>
        </h1>
      </div>
      <PortfolioClient />
    </div>
  );
}
