import { redirect } from "next/navigation";
import { AdminClient } from "@/components/AdminClient";
import { getCurrentUser } from "@/lib/session";
import { getDB } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const db = getDB();
  const users = db.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    balance: u.balance,
    positions: db.holdings.filter((h) => h.userId === u.id).length,
    createdAt: u.createdAt,
  }));

  const stats = {
    orders: db.orders.length,
    events: db.events.length,
    volume: db.assets.reduce((s, a) => s + a.volume, 0),
  };

  return <AdminClient users={users} stats={stats} />;
}
