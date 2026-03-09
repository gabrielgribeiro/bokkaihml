import { requireAdmin } from "@/lib/auth-guard";

export default async function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <>{children}</>;
}
