import { requireAdmin } from "@/lib/auth-guard";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <>{children}</>;
}
