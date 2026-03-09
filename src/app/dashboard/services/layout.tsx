import { requireAdmin } from "@/lib/auth-guard";

export default async function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <>{children}</>;
}
