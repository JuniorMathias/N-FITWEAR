import { useEffect, useState } from "react";

import type { DiscountTier } from "../../types/discount";
import { getDiscounts } from "../../services/discountService";

export function Atacado() {
  const [discounts, setDiscounts] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDiscounts()
      .then(setDiscounts)
      .catch((error) => {
        console.error("Erro ao buscar descontos:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="pt-10 pb-20 px-6 md:px-12 max-w-5xl mx-auto">
      {/* HEADER */}
      <section className="mb-16">
        <h1 className="font-display text-4xl md:text-6xl text-primary mb-4">
          Personalize com a sua marca
        </h1>

        <div className="w-24 h-[2px] bg-primary mb-6" />

        <p className="font-display text-xl md:text-2xl text-primary mb-6">
          Sua marca. Seu estilo. Sua identidade.
        </p>

        <p className="font-body text-neutral max-w-3xl leading-relaxed">
          Na N Fitwear, você também pode comprar nossas peças lisas,
          sem logomarca, e transformá-las na identidade da sua própria
          marca.
        </p>
      </section>

      <div className="space-y-8">
        {/* PERSONALIZAÇÃO */}
        <section className="bg-secondary border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-5">
            Crie sua própria coleção
          </h2>

          <div className="space-y-4 text-neutral leading-relaxed">
            <p>
              Escolha seus modelos, tamanhos e quantidades e receba as
              peças prontas para você personalizar com sua própria
              etiqueta, logo ou identidade visual.
            </p>

            <p>
              É a liberdade de trabalhar com peças de qualidade,
              acabamento premium e criar uma coleção que tenha a cara
              do seu negócio.
            </p>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section className="bg-white border border-tertiary p-8 md:p-10 rounded-sm">
          <h2 className="font-display text-3xl text-primary mb-8">
            Como funciona
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <span className="font-display text-4xl text-primary/30">
                01
              </span>

              <h3 className="font-semibold text-primary mt-3 mb-2">
                Escolha as peças
              </h3>

              <p className="text-neutral leading-relaxed">
                Selecione os modelos, cores e tamanhos que farão parte
                da sua coleção.
              </p>
            </div>

            <div>
              <span className="font-display text-4xl text-primary/30">
                02
              </span>

              <h3 className="font-semibold text-primary mt-3 mb-2">
                Nós produzimos
              </h3>

              <p className="text-neutral leading-relaxed">
                Receba suas peças lisas, sem logomarca, prontas para
                receber a identidade da sua marca.
              </p>
            </div>

            <div>
              <span className="font-display text-4xl text-primary/30">
                03
              </span>

              <h3 className="font-semibold text-primary mt-3 mb-2">
                Você personaliza
              </h3>

              <p className="text-neutral leading-relaxed">
                Adicione sua etiqueta, logo ou identidade visual e dê
                vida à sua própria coleção.
              </p>
            </div>
          </div>
        </section>

        {/* FRASE DE IMPACTO */}
        <section className="bg-primary text-secondary p-8 md:p-12">
          <p className="font-display text-3xl md:text-4xl leading-tight max-w-3xl">
            Você escolhe as peças.
            <br />
            Nós produzimos.
            <br />
            Você personaliza.
            <br />
            Sua marca ganha vida.
          </p>
        </section>

        {/* ATACADO */}
        <section className="bg-secondary border border-tertiary p-8 md:p-10 rounded-sm">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-widest text-neutral mb-2">
              Condições especiais
            </p>

            <h2 className="font-display text-3xl md:text-4xl text-primary">
              Atacado
            </h2>

            <p className="text-neutral mt-4 max-w-2xl leading-relaxed">
              Quanto maior o seu pedido, maior o desconto. Confira as
              condições para compras no atacado:
            </p>
          </div>

          {loading ? (
            <div className="text-sm text-neutral">
              Carregando condições...
            </div>
          ) : discounts.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {discounts.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-tertiary p-6"
                >
                  <p className="font-display text-3xl text-primary">
                    {item.percent}% OFF
                  </p>

                  <p className="mt-2 text-sm uppercase tracking-wider text-neutral">
                    A partir de {item.qty} peças
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-neutral">
              Entre em contato conosco para consultar as condições
              de atacado.
            </p>
          )}

          <p className="mt-8 text-sm text-neutral">
            Ideal para revendedores, lojas e marcas próprias.
          </p>
        </section>

        {/* CTA */}
        <section className="bg-white border border-tertiary p-8 md:p-12 text-center">
          <h2 className="font-display text-3xl md:text-4xl text-primary mb-4">
            Pronta para criar sua marca?
          </h2>

          <p className="text-neutral max-w-2xl mx-auto leading-relaxed mb-8">
            Escolha suas peças, monte sua coleção e transforme a
            qualidade N Fitwear na identidade do seu negócio.
          </p>

          <a
            href="https://wa.me/5585985104972"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-primary text-secondary px-8 py-4 uppercase tracking-wider text-sm font-semibold transition-opacity hover:opacity-90"
          >
            Falar com nossa equipe
          </a>
        </section>
      </div>
    </main>
  );
}