import { useState } from "react";
import { ArrowButton } from "../ui/Button/ArrowButton";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";

type Props = {
  form: any;
  setForm: React.Dispatch<any>;
  setStep: React.Dispatch<React.SetStateAction<number>>;
};

export function AddressStep({ form, setForm, setStep }: Props) {
  const [loadingCep, setLoadingCep] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev: any) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ✔ máscara CEP
  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, "")
      .slice(0, 8)
      .replace(/(\d{5})(\d{0,3})/, "$1-$2");
  };

  // ✔ busca CEP
  const fetchCEP = async (cep: string) => {
    const cleaned = cep.replace(/\D/g, "");

    if (cleaned.length !== 8) return;

    try {
      setLoadingCep(true);

      const res = await fetch(
        `https://viacep.com.br/ws/${cleaned}/json/`
      );
      const data = await res.json();

      if (!data.erro) {
        setForm((prev: any) => ({
          ...prev,
          address: data.logradouro || "",
          city: data.localidade || "",
        }));
      }
    } finally {
      setLoadingCep(false);
    }
  };

  const handleCEPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");

    setForm((prev: any) => ({
      ...prev,
      cep: formatCEP(raw),
    }));

    fetchCEP(raw);
  };

  // ✔ validação SEGURA
  const cleanCEP = (cep: string) =>
    cep?.replace(/\D/g, "") || "";

  const isValid =
    !!form.name?.trim() &&
    cleanCEP(form.cep).length === 8 &&
    !!form.number?.trim();

  const inputClass =
    "w-full bg-transparent border-b border-neutral/40 py-3 text-sm outline-none focus:border-primary transition";

  return (
    <div className="animate-fade-up max-w-xl mx-auto">
      {/* HEADER */}
      <div className="mb-10">
        <SectionTitle title="Endereço de entrega" />
        <p className="text-sm text-neutral mt-4">
          Preencha seus dados para continuar
        </p>
      </div>

      {/* FORM */}
      <div className="grid gap-6">
        {/* NOME */}
        <input
          name="name"
          placeholder="Nome completo *"
          value={form.name}
          onChange={handleChange}
          className={inputClass}
        />

        {/* CEP */}
        <input
          name="cep"
          placeholder="CEP *"
          value={form.cep}
          onChange={handleCEPChange}
          maxLength={9}
          className={inputClass}
        />

        {/* RUA */}
        <input
          name="address"
          placeholder={loadingCep ? "Buscando endereço..." : "Rua"}
          value={form.address}
          onChange={handleChange}
          className={inputClass}
        />

        {/* NÚMERO */}
        <input
          name="number"
          placeholder="Número *"
          value={form.number}
          onChange={handleChange}
          className={inputClass}
        />

        {/* CIDADE */}
        <input
          name="city"
          placeholder="Cidade"
          value={form.city}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      {/* BUTTONS */}
      <div className="mt-12 flex justify-between items-center">
        <ArrowButton variant="neutral" onClick={() => setStep(0)}>
          Voltar
        </ArrowButton>

        <ArrowButton
          variant="primary"
          disabled={!isValid}
          onClick={() => setStep(2)}
        >
          Continuar
        </ArrowButton>
      </div>
    </div>
  );
}