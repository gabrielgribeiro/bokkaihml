import Link from "next/link";
import { Zap } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary to-[#152d4a] flex flex-col">
      <header className="px-6 py-5 flex justify-center">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary/20">
            <Zap className="h-3.5 w-3.5 text-secondary" />
          </div>
          <span className="font-heading text-xl font-bold text-white group-hover:text-secondary transition-colors">
            Bokkai
          </span>
        </Link>
      </header>
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        {children}
      </div>
    </div>
  );
}
