import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Termos de Uso — Bokkai",
  description: "Termos de uso da plataforma Bokkai.",
};

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
              <span className="text-primary font-bold text-xs">B</span>
            </div>
            <span className="font-heading text-xl font-bold text-primary group-hover:text-primary/80 transition-colors">
              Bokkai
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10">
            <h1 className="font-heading text-4xl font-bold text-primary">Termos de Uso</h1>
            <p className="mt-2 text-sm text-gray-500">Última atualização: 07 de março de 2026</p>
          </div>

          <div className="prose prose-gray max-w-none space-y-10">
            {/* 1 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                1. Aceitação dos Termos
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Ao acessar ou utilizar a plataforma Bokkai (&ldquo;Serviço&rdquo;), você concorda em cumprir e estar
                vinculado a estes Termos de Uso. Se você não concordar com qualquer parte destes termos,
                não poderá acessar o Serviço. Estes termos se aplicam a todos os usuários da plataforma,
                incluindo profissionais cadastrados e seus clientes.
              </p>
            </section>

            {/* 2 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                2. Descrição do Serviço
              </h2>
              <p className="text-gray-700 leading-relaxed">
                O Bokkai é uma plataforma de agendamento online que permite a profissionais de diversas
                áreas (barbearias, clínicas de estética, pet shops, dentistas, personal trainers,
                tatuadores, terapeutas, fotógrafos e outros) gerenciar seus serviços, horários e
                agendamentos de forma digital. O Serviço inclui:
              </p>
              <ul className="mt-3 space-y-1.5 text-gray-700 list-disc pl-6">
                <li>Página profissional personalizada com link compartilhável</li>
                <li>Sistema de agendamento online disponível 24 horas por dia</li>
                <li>Notificações e lembretes automáticos via WhatsApp</li>
                <li>Sistema de avaliações com estrelas e fotos</li>
                <li>Gestão de equipe e múltiplos profissionais</li>
                <li>Dashboard com métricas e relatórios</li>
              </ul>
            </section>

            {/* 3 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                3. Cadastro e Conta
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Para utilizar o Serviço como profissional, você deve criar uma conta fornecendo informações
                verdadeiras, precisas, atuais e completas. Você é responsável por:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>Manter a confidencialidade de sua senha e credenciais de acesso</li>
                <li>Todas as atividades realizadas em sua conta</li>
                <li>Notificar imediatamente o Bokkai em caso de uso não autorizado de sua conta</li>
                <li>Manter suas informações de perfil atualizadas</li>
              </ul>
              <p className="mt-3 text-gray-700 leading-relaxed">
                O Bokkai reserva-se o direito de encerrar contas que violem estes Termos de Uso ou que
                apresentem atividade suspeita.
              </p>
            </section>

            {/* 4 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                4. Responsabilidades do Usuário
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Ao utilizar o Bokkai, você concorda em não:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>Fornecer informações falsas ou enganosas</li>
                <li>Utilizar o Serviço para fins ilegais ou não autorizados</li>
                <li>Violar qualquer lei aplicável em sua jurisdição</li>
                <li>Transmitir vírus, malware ou qualquer código malicioso</li>
                <li>Tentar obter acesso não autorizado a sistemas ou dados de outros usuários</li>
                <li>Interferir ou interromper a integridade ou o desempenho do Serviço</li>
                <li>Coletar dados de outros usuários sem consentimento</li>
              </ul>
            </section>

            {/* 5 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                5. Agendamentos e Cancelamentos
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                O Bokkai atua como intermediador tecnológico entre profissionais e seus clientes. Em relação
                a agendamentos:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>
                  Os profissionais são responsáveis por definir e manter suas políticas de cancelamento
                </li>
                <li>O Bokkai não se responsabiliza por disputas entre profissionais e clientes</li>
                <li>Agendamentos confirmados geram obrigações apenas entre profissional e cliente</li>
                <li>
                  O Bokkai não garante a disponibilidade contínua do Serviço e pode apresentar
                  interrupções programadas ou não programadas
                </li>
              </ul>
            </section>

            {/* 6 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                6. Propriedade Intelectual
              </h2>
              <p className="text-gray-700 leading-relaxed">
                O Serviço e seu conteúdo original, funcionalidades e design são propriedade exclusiva do
                Bokkai e estão protegidos por leis de direitos autorais, marcas comerciais e outros
                direitos de propriedade intelectual. É vedado copiar, modificar, distribuir, vender ou
                arrendar qualquer parte do Serviço sem permissão expressa por escrito. O conteúdo
                inserido pelos usuários (fotos, descrições, avaliações) permanece de propriedade do
                usuário que o inseriu, sendo concedida ao Bokkai licença limitada para exibi-lo na
                plataforma.
              </p>
            </section>

            {/* 7 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                7. Limitação de Responsabilidade
              </h2>
              <p className="text-gray-700 leading-relaxed">
                O Bokkai não será responsável por quaisquer danos indiretos, incidentais, especiais,
                consequenciais ou punitivos, incluindo perda de lucros, dados, uso ou outros valores
                intangíveis, resultantes de: (i) seu acesso ou uso, ou incapacidade de acessar ou usar
                o Serviço; (ii) qualquer conduta ou conteúdo de terceiros no Serviço; (iii) conteúdo
                obtido por meio do Serviço; e (iv) acesso não autorizado, uso ou alteração de suas
                transmissões ou conteúdo. O Serviço é fornecido &ldquo;como está&rdquo; sem garantias de qualquer
                natureza.
              </p>
            </section>

            {/* 8 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                8. Modificações nos Termos
              </h2>
              <p className="text-gray-700 leading-relaxed">
                O Bokkai reserva-se o direito de modificar estes Termos de Uso a qualquer momento. As
                alterações entrarão em vigor imediatamente após a publicação na plataforma. Notificaremos
                os usuários sobre mudanças significativas por e-mail ou por aviso em destaque na
                plataforma. O uso continuado do Serviço após a publicação das alterações constitui
                aceitação dos novos termos.
              </p>
            </section>

            {/* 9 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                9. Contato
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Em caso de dúvidas sobre estes Termos de Uso, entre em contato conosco pelo e-mail{" "}
                <a href="mailto:contato@bokkai.com.br" className="text-secondary hover:underline font-medium">
                  contato@bokkai.com.br
                </a>
                . Nossa equipe estará disponível para esclarecimentos em dias úteis, das 9h às 18h
                (horário de Brasília).
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-100">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-secondary/80 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para a página inicial
            </Link>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
