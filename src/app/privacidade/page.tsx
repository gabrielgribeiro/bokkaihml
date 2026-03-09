import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Política de Privacidade — Bokkai",
  description:
    "Política de privacidade e proteção de dados da plataforma Bokkai. LGPD compliant.",
};

export default function PrivacidadePage() {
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
            <h1 className="font-heading text-4xl font-bold text-primary">
              Política de Privacidade
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Última atualização: 07 de março de 2026
            </p>
          </div>

          <div className="mb-8 rounded-xl border border-secondary/20 bg-secondary/5 p-5">
            <p className="text-sm text-gray-700 leading-relaxed">
              O Bokkai está em conformidade com a{" "}
              <strong>Lei Geral de Proteção de Dados (LGPD)</strong> — Lei nº 13.709/2018. Esta
              política descreve como coletamos, usamos, compartilhamos e protegemos suas informações
              pessoais.
            </p>
          </div>

          <div className="prose prose-gray max-w-none space-y-10">
            {/* 1 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                1. Informações que Coletamos
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Coletamos diferentes tipos de informações conforme sua interação com o Bokkai:
              </p>
              <h3 className="font-heading text-lg font-semibold text-gray-800 mb-2">
                Informações fornecidas por você:
              </h3>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6 mb-4">
                <li>Nome completo, e-mail e telefone ao criar uma conta</li>
                <li>Informações do negócio (nome, segmento, endereço)</li>
                <li>Fotos de perfil e imagens de serviços</li>
                <li>Conteúdo de avaliações e comentários</li>
                <li>Informações de agendamentos (data, serviço, horário)</li>
              </ul>
              <h3 className="font-heading text-lg font-semibold text-gray-800 mb-2">
                Informações coletadas automaticamente:
              </h3>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>Endereço IP e dados de navegação</li>
                <li>Tipo de dispositivo e sistema operacional</li>
                <li>Páginas visitadas e tempo de acesso</li>
                <li>Dados de uso e interação com a plataforma</li>
              </ul>
            </section>

            {/* 2 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                2. Como Usamos suas Informações
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Utilizamos as informações coletadas para:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>Fornecer, manter e melhorar o Serviço</li>
                <li>Processar agendamentos e enviar confirmações e lembretes</li>
                <li>Autenticar usuários e proteger suas contas</li>
                <li>Enviar comunicações sobre o Serviço (atualizações, alertas de segurança)</li>
                <li>Personalizar a experiência na plataforma</li>
                <li>Analisar métricas de uso para aprimorar o produto</li>
                <li>Cumprir obrigações legais e regulatórias</li>
                <li>Prevenir fraudes e abusos na plataforma</li>
              </ul>
            </section>

            {/* 3 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                3. Compartilhamento de Dados
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                O Bokkai <strong>não vende</strong> seus dados pessoais a terceiros. Podemos
                compartilhar informações nas seguintes situações:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>
                  <strong>Entre profissionais e clientes:</strong> dados necessários para a realização
                  de agendamentos são compartilhados entre as partes envolvidas
                </li>
                <li>
                  <strong>Provedores de serviço:</strong> empresas que nos auxiliam na operação da
                  plataforma (hospedagem, envio de e-mails e notificações), sob acordos de
                  confidencialidade
                </li>
                <li>
                  <strong>Cumprimento legal:</strong> quando exigido por lei, ordem judicial ou
                  autoridades regulatórias
                </li>
                <li>
                  <strong>Proteção de direitos:</strong> quando necessário para proteger os direitos,
                  propriedade ou segurança do Bokkai, de usuários ou do público
                </li>
              </ul>
            </section>

            {/* 4 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                4. Armazenamento e Segurança
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Seus dados são armazenados em servidores seguros utilizando o Supabase, com
                infraestrutura na nuvem. Adotamos as seguintes medidas de segurança:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>Transmissão de dados criptografada via TLS/SSL</li>
                <li>Senhas armazenadas com hash criptográfico seguro</li>
                <li>Controle de acesso baseado em funções (Row Level Security)</li>
                <li>Monitoramento contínuo de atividades suspeitas</li>
                <li>Backups regulares dos dados</li>
              </ul>
              <p className="mt-3 text-gray-700 leading-relaxed">
                Embora adotemos medidas rigorosas de segurança, nenhum sistema é 100% inviolável.
                Em caso de incidente de segurança que afete seus dados, notificaremos você e a
                Autoridade Nacional de Proteção de Dados (ANPD) conforme exigido pela LGPD.
              </p>
            </section>

            {/* 5 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                5. Cookies
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Utilizamos cookies e tecnologias similares para:
              </p>
              <ul className="space-y-1.5 text-gray-700 list-disc pl-6">
                <li>
                  <strong>Cookies essenciais:</strong> necessários para o funcionamento da
                  plataforma (autenticação, sessão)
                </li>
                <li>
                  <strong>Cookies analíticos:</strong> para entender como os usuários interagem
                  com a plataforma e melhorar a experiência
                </li>
                <li>
                  <strong>Cookies de preferências:</strong> para lembrar suas configurações e
                  personalizar sua experiência
                </li>
              </ul>
              <p className="mt-3 text-gray-700 leading-relaxed">
                Você pode configurar seu navegador para recusar cookies, porém isso pode afetar
                o funcionamento de algumas funcionalidades da plataforma.
              </p>
            </section>

            {/* 6 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                6. Seus Direitos (LGPD)
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018),
                você tem os seguintes direitos:
              </p>
              <ul className="space-y-2 text-gray-700 list-disc pl-6">
                <li>
                  <strong>Acesso:</strong> solicitar confirmação de que tratamos seus dados e
                  obter uma cópia deles
                </li>
                <li>
                  <strong>Correção:</strong> solicitar a correção de dados incompletos, inexatos
                  ou desatualizados
                </li>
                <li>
                  <strong>Anonimização, bloqueio ou eliminação:</strong> de dados desnecessários
                  ou tratados em desconformidade com a LGPD
                </li>
                <li>
                  <strong>Portabilidade:</strong> solicitar a transferência dos seus dados a outro
                  fornecedor de serviço
                </li>
                <li>
                  <strong>Eliminação:</strong> solicitar a exclusão completa de sua conta e dados
                  pessoais. Este direito já está implementado na plataforma — você pode excluir
                  sua conta a qualquer momento nas configurações
                </li>
                <li>
                  <strong>Informação:</strong> sobre os terceiros com quem compartilhamos seus dados
                </li>
                <li>
                  <strong>Revogação do consentimento:</strong> a qualquer momento, sem prejuízo
                  das atividades realizadas com base no consentimento anterior
                </li>
                <li>
                  <strong>Oposição:</strong> se discordar de algum tratamento realizado sem seu
                  consentimento
                </li>
              </ul>
              <p className="mt-3 text-gray-700 leading-relaxed">
                Para exercer qualquer um destes direitos, entre em contato conosco pelo e-mail indicado
                na seção 10 desta política.
              </p>
            </section>

            {/* 7 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                7. Retenção de Dados
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Mantemos seus dados pessoais pelo tempo necessário para fornecer o Serviço e cumprir
                nossas obrigações legais. Após a exclusão da conta, os dados pessoais são removidos
                dos nossos sistemas em até 30 dias, exceto quando a retenção for exigida por lei
                (como registros fiscais e contábeis, que podem ser mantidos pelo prazo legal
                aplicável). Dados anonimizados poderão ser retidos por prazo indeterminado para
                fins estatísticos.
              </p>
            </section>

            {/* 8 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                8. Menores de Idade
              </h2>
              <p className="text-gray-700 leading-relaxed">
                O Bokkai não é destinado a menores de 18 anos. Não coletamos intencionalmente
                dados pessoais de crianças ou adolescentes. Se tomarmos conhecimento de que
                coletamos dados de menores sem o consentimento dos responsáveis legais, tomaremos
                medidas para remover essas informações imediatamente. Caso identifique tal situação,
                entre em contato conosco imediatamente.
              </p>
            </section>

            {/* 9 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                9. Alterações nesta Política
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você
                sobre quaisquer alterações significativas por e-mail ou por aviso em destaque na
                plataforma. A data da &ldquo;Última atualização&rdquo; no início desta página indica quando
                esta política foi revisada pela última vez. Recomendamos que você revise esta
                política periodicamente. O uso continuado do Serviço após a publicação das
                alterações constitui aceitação da política revisada.
              </p>
            </section>

            {/* 10 */}
            <section>
              <h2 className="font-heading text-2xl font-semibold text-primary mb-3">
                10. Contato do DPO (Encarregado de Dados)
              </h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                Em conformidade com a LGPD, designamos um Encarregado pelo Tratamento de Dados
                Pessoais (DPO). Para exercer seus direitos, esclarecer dúvidas sobre esta política
                ou comunicar qualquer incidente relacionado à proteção de seus dados, entre em
                contato:
              </p>
              <div className="rounded-xl border border-gray-100 bg-white p-6 space-y-2">
                <p className="text-gray-700 text-sm">
                  <strong>Empresa:</strong> Bokkai Tecnologia
                </p>
                <p className="text-gray-700 text-sm">
                  <strong>E-mail DPO:</strong>{" "}
                  <a
                    href="mailto:privacidade@bokkai.com.br"
                    className="text-secondary hover:underline font-medium"
                  >
                    privacidade@bokkai.com.br
                  </a>
                </p>
                <p className="text-gray-700 text-sm">
                  <strong>E-mail geral:</strong>{" "}
                  <a
                    href="mailto:contato@bokkai.com.br"
                    className="text-secondary hover:underline font-medium"
                  >
                    contato@bokkai.com.br
                  </a>
                </p>
                <p className="text-gray-700 text-sm">
                  <strong>Horário de atendimento:</strong> Segunda a sexta, das 9h às 18h
                  (horário de Brasília)
                </p>
              </div>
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
