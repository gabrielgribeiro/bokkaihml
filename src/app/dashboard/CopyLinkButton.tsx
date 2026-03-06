"use client";

import { useState } from "react";

export default function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select text
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="mt-2 rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-600 transition-colors"
    >
      {copied ? "Copiado!" : "Copiar"}
    </button>
  );
}
