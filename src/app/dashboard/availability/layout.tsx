import { requireAdmin } from "@/lib/auth-guard";

export default async function AvailabilityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <>{children}</>;
}
