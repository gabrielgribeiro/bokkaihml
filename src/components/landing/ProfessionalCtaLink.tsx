"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

type ProfessionalCtaLinkProps = ComponentProps<typeof Link> & {
  clientMessage?: string;
};

export function ProfessionalCtaLink({
  clientMessage = "Você já está logado como cliente.",
  onClick,
  ...props
}: ProfessionalCtaLinkProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      if (!data.user || !active) return;
      fetch("/api/client/profile")
        .then((res) => {
          if (active && res.ok) setIsClient(true);
        })
        .catch(() => {});
    });

    return () => {
      active = false;
    };
  }, []);

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (isClient) {
      e.preventDefault();
      onClick?.(e);
      toast(clientMessage);
      return;
    }
    onClick?.(e);
  }

  return <Link {...props} onClick={handleClick} />;
}
