export function ExchangesPage() {
  return (
    <main className="pt-32 pb-20 px-6 md:px-12 max-w-5xl mx-auto">
      {/* Header */}
      <section className="mb-16">
        <h1 className="font-display text-4xl md:text-6xl text-primary mb-4">
          Trocas & Devoluções
        </h1>

        <div className="w-24 h-[2px] bg-primary mb-6" />

        <p className="font-body text-neutral max-w-2xl leading-relaxed">
          Na N Fitwear, prezamos pela qualidade dos nossos produtos e pela
          satisfação de nossas clientes. Confira abaixo nossa política de
          trocas e devoluções.
        </p>
      </section>

      <div className="space-y-8">
        {/* Troca por tamanho */}
        <section className="bg-secondary border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-4">
            Troca por tamanho
          </h2>

          <p className="font-body text-neutral leading-relaxed mb-6">
            Caso seja necessário realizar a troca de uma peça por tamanho, a
            solicitação deverá ser feita em até <strong>7 dias corridos</strong>{" "}
            após o recebimento do pedido.
          </p>

          <div>
            <h3 className="font-semibold text-primary mb-3">
              A peça deverá estar:
            </h3>

            <ul className="space-y-2 text-neutral">
              <li>• Sem sinais de uso</li>
              <li>• Com etiqueta afixada</li>
              <li>• Sem odores, manchas ou alterações</li>
              <li>• Em perfeitas condições</li>
            </ul>
          </div>
        </section>

        {/* Produto com defeito */}
        <section className="bg-white border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-4">
            Produto com defeito
          </h2>

          <p className="font-body text-neutral leading-relaxed">
            Se o produto apresentar defeito de fabricação, entre em contato
            conosco em até <strong>30 dias</strong> após o recebimento. Após
            análise, sendo constatado o defeito, realizaremos a troca sem custo
            adicional.
          </p>
        </section>

        {/* Custos */}
        <section className="bg-secondary border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-6">
            Custos de envio
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-tertiary p-5 bg-white">
              <h3 className="font-semibold text-primary mb-2">
                Defeito ou erro no envio
              </h3>

              <p className="text-neutral leading-relaxed">
                Os custos de frete serão de responsabilidade da N Fitwear.
              </p>
            </div>

            <div className="border border-tertiary p-5 bg-white">
              <h3 className="font-semibold text-primary mb-2">
                Troca por escolha da cliente
              </h3>

              <p className="text-neutral leading-relaxed">
                Os custos de envio ficam sob responsabilidade da cliente.
              </p>
            </div>
          </div>
        </section>

        {/* Como solicitar */}
        <section className="bg-primary text-secondary p-8 md:p-12">
          <h2 className="font-display text-3xl mb-6">
            Como solicitar sua troca
          </h2>

          <p className="mb-6 text-secondary/80">
            Entre em contato através do nosso WhatsApp informando:
          </p>

          <ul className="space-y-3 mb-8">
            <li>• Nome completo</li>
            <li>• Número do pedido</li>
            <li>• Motivo da troca ou devolução</li>
          </ul>

          <div className="border-t border-secondary/20 pt-6">
            <p className="text-secondary/80">
              Nossa equipe terá prazer em ajudar você.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}