"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Client-side guard for admin-only pages.
 * If the logged-in user is a team "member", they are redirected to /dashboard.
 * While checking, children are hidden to prevent flash of content.
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    fetch("/api/teams/role")
      .then((r) => r.json())
      .then((data) => {
        if (data.role === "member") {
          router.replace("/dashboard");
        } else {
          setAllowed(true);
        }
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [router]);

  if (!allowed) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
