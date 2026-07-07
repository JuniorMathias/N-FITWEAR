export function PrivacyPolicyPage() {
  return (
    <main className="pt-32 pb-20 px-6 md:px-12 max-w-5xl mx-auto">
      {/* Header */}
      <section className="mb-16">
        <h1 className="font-display text-4xl md:text-6xl text-primary mb-4">
          Política de Privacidade
        </h1>

        <div className="w-24 h-[2px] bg-primary mb-6" />

        <p className="font-body text-neutral max-w-2xl leading-relaxed">
          Sua privacidade é importante para nós. A N Fitwear trata seus dados
          com responsabilidade, transparência e segurança, garantindo uma
          experiência de compra confiável e protegida.
        </p>
      </section>

      <div className="space-y-8">
        {/* Dados coletados */}
        <section className="bg-secondary border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-4">
            Dados que coletamos
          </h2>

          <p className="font-body text-neutral leading-relaxed mb-6">
            Coletamos apenas as informações necessárias para processar pedidos,
            realizar entregas e oferecer um atendimento eficiente.
          </p>

          <ul className="space-y-2 text-neutral">
            <li>• Nome completo</li>
            <li>• E-mail e telefone</li>
            <li>• Endereço de entrega</li>
            <li>• Informações relacionadas ao pedido</li>
          </ul>
        </section>

        {/* Uso das informações */}
        <section className="bg-white border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-4">
            Como utilizamos suas informações
          </h2>

          <p className="font-body text-neutral leading-relaxed">
            Seus dados são utilizados exclusivamente para processar compras,
            fornecer suporte ao cliente, enviar atualizações sobre pedidos e
            melhorar sua experiência em nossa loja.
          </p>
        </section>

        {/* Segurança */}
        <section className="bg-secondary border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-4">
            Segurança e proteção
          </h2>

          <p className="font-body text-neutral leading-relaxed">
            Adotamos medidas de segurança para proteger suas informações contra
            acessos não autorizados, alterações ou divulgação indevida. Seus
            dados são tratados com confidencialidade e respeito.
          </p>
        </section>

        {/* Compartilhamento */}
        <section className="bg-white border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-4">
            Compartilhamento de dados
          </h2>

          <p className="font-body text-neutral leading-relaxed">
            Não comercializamos seus dados pessoais. As informações podem ser
            compartilhadas apenas com parceiros essenciais para a operação da
            loja, como plataformas de pagamento e serviços de entrega.
          </p>
        </section>

        {/* Contato */}
        <section className="bg-primary text-secondary p-8 md:p-12">
          <h2 className="font-display text-3xl mb-6">
            Dúvidas sobre privacidade?
          </h2>

          <p className="text-secondary/80 leading-relaxed mb-6">
            Caso tenha qualquer dúvida sobre a forma como tratamos seus dados,
            nossa equipe está disponível para ajudar.
          </p>

          <div className="border-t border-secondary/20 pt-6">
            <p className="text-secondary/80">
              Entre em contato através dos nossos canais de atendimento e teremos
              prazer em esclarecer qualquer questão.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}