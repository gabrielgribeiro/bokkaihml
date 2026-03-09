"use client";

import Link from "next/link";
import { Zap, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { ProfessionalCtaLink } from "@/components/landing/ProfessionalCtaLink";

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Funcionalidades", href: "#funcionalidades" },
    { label: "Segmentos", href: "#segmentos" },
    { label: "Avaliações", href: "#avaliacoes" },
    { label: "Preços", href: "#precos" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm"
          : "bg-primary/95 backdrop-blur-sm border-b border-white/10"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              scrolled ? "bg-primary/10" : "bg-secondary/20"
            }`}
          >
            <Zap
              className={`h-3.5 w-3.5 transition-colors ${
                scrolled ? "text-primary" : "text-secondary"
              }`}
            />
          </div>
          <span
            className={`font-heading text-xl font-bold transition-colors ${
              scrolled ? "text-primary" : "text-white"
            }`}
          >
            Bokkai
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`text-sm font-medium transition-colors ${
                scrolled
                  ? "text-gray-600 hover:text-primary"
                  : "text-blue-200 hover:text-white"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/client/login"
            className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              scrolled
                ? "border-gray-200 text-gray-700 hover:bg-gray-50"
                : "border-white/30 text-white hover:bg-white/10"
            }`}
          >
            Meus agendamentos
          </Link>
          <ProfessionalCtaLink
            href="/login"
            className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              scrolled
                ? "border-gray-200 text-gray-700 hover:bg-gray-50"
                : "border-white/30 text-white hover:bg-white/10"
            }`}
          >
            Área profissional
          </ProfessionalCtaLink>
          <ProfessionalCtaLink
            href="/register"
            className="rounded-xl bg-secondary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary/90 transition-colors shadow-sm"
          >
            Começar grátis
          </ProfessionalCtaLink>
        </div>

        {/* Mobile hamburger */}
        <button
          className={`md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg transition-colors ${
            scrolled
              ? "text-gray-600 hover:bg-gray-100"
              : "text-white hover:bg-white/10"
          }`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-primary px-6 py-4 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-blue-200 hover:text-white transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="flex flex-col gap-3 pt-2 border-t border-white/10">
            <Link
              href="/client/login"
              className="text-center rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Meus agendamentos
            </Link>
            <ProfessionalCtaLink
              href="/login"
              className="text-center rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Área profissional
            </ProfessionalCtaLink>
            <ProfessionalCtaLink
              href="/register"
              className="text-center rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-white hover:bg-secondary/90 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Começar grátis
            </ProfessionalCtaLink>
          </div>
        </div>
      )}
    </header>
  );
}
