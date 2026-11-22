import { useEffect, useState } from "react";
import type { Coupon } from "../../types/coupon";
import { Link } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { useToast } from "../ui/Toast/ToastContext";
import { getCoupons, saveCoupons } from "../../services/couponService";

function emptyCoupon(): Coupon {
  return {
    id: crypto.randomUUID(),
    code: "",
    percent: "",
    active: true,
  };
}

export default function CouponAdminForm() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getCoupons()
      .then((data) => setCoupons(data.length ? data : [emptyCoupon()]))
      .finally(() => setLoading(false));
  }, []);

  function updateCoupon(
    id: string,
    field: keyof Coupon,
    value: string | boolean,
  ) {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
  }

  function addCoupon() {
    setCoupons((prev) => [...prev, emptyCoupon()]);
  }

  async function removeCoupon(id: string) {
    const next = coupons.filter((c) => c.id !== id);

    try {
      await saveCoupons(next);
      setCoupons(next.length ? next : [emptyCoupon()]);
      addToast("Cupom removido.", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao remover cupom.", "error");
    }
  }

  function validate(): string | null {
    const withCode = coupons.filter((c) => c.code.trim());
    if (withCode.length === 0) return "Adicione ao menos um cupom com código.";

    for (const c of withCode) {
      if (!c.percent || Number(c.percent) <= 0) {
        return `Informe um percentual válido para o cupom "${c.code}".`;
      }
    }

    const codes = withCode.map((c) => c.code.trim().toUpperCase());
    const hasDuplicate = codes.some(
      (code, index) => codes.indexOf(code) !== index,
    );
    if (hasDuplicate) return "Existem códigos de cupom duplicados.";

    return null;
  }

  async function handleSave() {
    const validationError = validate();
    if (validationError) {
      addToast(validationError, "error");
      return;
    }

    setSaving(true);
    try {
      const cleaned = coupons.filter((c) => c.code.trim());
      await saveCoupons(cleaned);
      setCoupons(cleaned.length ? cleaned : [emptyCoupon()]);
      addToast("Cupons salvos com sucesso!", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao salvar cupons.", "error");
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
        <h2 className="text-lg font-semibold">Gerenciar cupons de desconto</h2>

        <Link
          to="/admin/produtos"
          className="inline-flex items-center justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          Ver Produtos
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex items-center gap-2 border p-3 rounded flex-wrap"
          >
            <input
              className="border rounded px-2 py-1 min-w-0 flex-1 uppercase"
              placeholder="Código (ex: BEMVINDO10)"
              value={coupon.code}
              onChange={(e) =>
                updateCoupon(coupon.id, "code", e.target.value.toUpperCase())
              }
            />
            <input
              className="border rounded px-2 py-1 min-w-0 w-28"
              placeholder="% desconto"
              value={coupon.percent}
              onChange={(e) =>
                updateCoupon(coupon.id, "percent", e.target.value)
              }
            />
            <label className="flex items-center gap-1.5 text-xs text-neutral-600 shrink-0">
              <input
                type="checkbox"
                checked={coupon.active !== false}
                onChange={(e) =>
                  updateCoupon(coupon.id, "active", e.target.checked)
                }
              />
              Ativo
            </label>
            <button
              type="button"
              onClick={() => removeCoupon(coupon.id)}
              aria-label="Remover cupom"
              className="shrink-0 text-red-600 hover:text-rnpmed-700 p-1 cursor-pointer"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={addCoupon}
          className="border rounded px-3 py-1 text-sm cursor-pointer"
        >
          + Adicionar cupom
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
