import Link from "next/link";
import { Zap, Instagram, Twitter, Heart } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-foreground px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary/20">
                <Zap className="h-3.5 w-3.5 text-secondary" />
              </div>
              <span className="font-heading text-xl font-bold text-white">Bokkai</span>
            </div>
            <p className="text-sm text-gray-400 max-w-xs">
              Sua agenda no automático. Agendamento online para profissionais que vivem de agenda.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a
                href="https://instagram.com/bokkai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-gray-400 hover:text-white hover:bg-white/20 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com/bokkai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-gray-400 hover:text-white hover:bg-white/20 transition-colors"
                aria-label="Twitter / X"
              >
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-white mb-4">Produto</h3>
            <ul className="space-y-2.5">
              <li>
                <a href="#funcionalidades" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Funcionalidades
                </a>
              </li>
              <li>
                <a href="#precos" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Preços
                </a>
              </li>
              <li>
                <Link href="/register" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Criar conta
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Entrar
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/termos" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Política de Privacidade
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Bokkai. Todos os direitos reservados.
          </p>
          <p className="inline-flex items-center gap-1 text-sm text-gray-500">
            Feito com <Heart className="h-3.5 w-3.5 text-red-400 fill-red-400" /> no Brasil
          </p>
        </div>
      </div>
    </footer>
  );
}
