// src/components/Admin/DiscountAdminForm.tsx
import { useEffect, useState } from "react";
import type { DiscountTier } from "../../types/discount";
import { Link } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { useToast } from "../ui/Toast/ToastContext";
import { getDiscounts, saveDiscounts } from "../../services/discountService";

function emptyTier(): DiscountTier {
  return {
    id: crypto.randomUUID(),
    percent: "",
    qty: "",
  };
}

export default function DiscountAdminForm() {
  const [tiers, setTiers] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getDiscounts()
      .then((data) => setTiers(data.length ? data : [emptyTier()]))
      .finally(() => setLoading(false));
  }, []);

  function updateTier(id: string, field: keyof DiscountTier, value: string) {
    setTiers((prev) =>
      prev.map((tier) => (tier.id === id ? { ...tier, [field]: value } : tier))
    );
  }

  function addTier() {
    setTiers((prev) => [...prev, emptyTier()]);
  }

  function removeTier(id: string) {
    setTiers((prev) => prev.filter((tier) => tier.id !== id));
    addToast("Faixa removida.", "success");
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveDiscounts(tiers);
      addToast("Desconto salvo com sucesso!", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao salvar descontos.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Carregando...</p>;
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
        <h2 className="text-lg font-semibold">Gerenciar descontos</h2>

        <Link
          to="/admin/produtos"
          className="inline-flex items-center justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          Ver Produtos
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className="flex items-center gap-2 border p-3 rounded"
          >
            <input
              className="border rounded px-2 py-1 min-w-0 flex-1"
              placeholder="Ex: Total de desconto"
              value={tier.percent}
              onChange={(e) => updateTier(tier.id, "percent", e.target.value)}
            />
            <input
              className="border rounded px-2 py-1 min-w-0 flex-1"
              placeholder="Ex: Quantidade de peças"
              value={tier.qty}
              onChange={(e) => updateTier(tier.id, "qty", e.target.value)}
            />
            <button
              type="button"
              onClick={() => removeTier(tier.id)}
              aria-label="Remover faixa"
              className="shrink-0 text-red-600 hover:text-red-700 p-1 cursor-pointer"
            >
               <FiTrash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={addTier}
          className="border rounded px-3 py-1 text-sm cursor-pointer"
        >
          + Adicionar faixa
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-white rounded px-3 py-1 text-sm cursor-pointer"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
}