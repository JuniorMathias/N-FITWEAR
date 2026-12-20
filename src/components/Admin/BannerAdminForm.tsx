// src/components/Admin/BannerAdminForm.tsx
import { useEffect, useRef, useState } from "react";
import {
  FiArrowDown,
  FiArrowUp,
  FiImage,
  FiSmartphone,
  FiTrash2,
} from "react-icons/fi";
import { useToast } from "../ui/Toast/ToastContext";
import {
  getBanners,
  optimizedImage,
  saveBanners,
  uploadBannerImage,
} from "../../services/bannerService";
import type { HeroBanner } from "../../types/banner";

type ImageField = "imageDesktop" | "imageMobile";

/** Botão que abre o seletor de arquivo e devolve o arquivo escolhido */
function FilePickButton({
  label,
  onPick,
  disabled,
  className,
}: {
  label: string;
  onPick: (file: File) => void;
  disabled?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className={
          className ??
          "cursor-pointer rounded border px-3 py-1 text-sm disabled:cursor-wait disabled:opacity-50"
        }
      >
        {label}
      </button>
    </>
  );
}

export default function BannerAdminForm() {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  // chave "id:campo" (ou "new") do upload em andamento
  const [uploading, setUploading] = useState<string | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    getBanners()
      .then(setBanners)
      .catch((error) => {
        console.error(error);
        addToast("Erro ao carregar os banners.", "error");
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(id: string, patch: Partial<HeroBanner>) {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    setDirty(true);
  }

  async function upload(file: File, key: string): Promise<string | null> {
    setUploading(key);
    try {
      return await uploadBannerImage(file);
    } catch (error) {
      console.error(error);
      addToast("Erro ao enviar a imagem.", "error");
      return null;
    } finally {
      setUploading(null);
    }
  }

  async function addBanner(file: File) {
    const url = await upload(file, "new");
    if (!url) return;
    setBanners((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        imageDesktop: url,
        imageMobile: "",
        alt: "",
        link: "",
        active: true,
      },
    ]);
    setDirty(true);
    addToast("Imagem enviada. Clique em Salvar para publicar.", "success");
  }

  async function replaceImage(id: string, field: ImageField, file: File) {
    const url = await upload(file, `${id}:${field}`);
    if (url) update(id, { [field]: url });
  }

  function move(index: number, direction: -1 | 1) {
    setBanners((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setDirty(true);
  }

  function remove(id: string) {
    if (!window.confirm("Excluir este banner do carrossel?")) return;
    setBanners((prev) => prev.filter((b) => b.id !== id));
    setDirty(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveBanners(banners);
      setDirty(false);
      addToast("Carrossel salvo!", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao salvar o carrossel.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="p-4">Carregando...</p>;

  const activeCount = banners.filter((b) => b.active).length;

  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Carrossel da home</h2>
      </div>

      <p className="mb-6 text-sm text-neutral-500">
        Tamanho recomendado: <strong>2560 × 980 px</strong> para computador e,
        opcionalmente, <strong>1080 × 1350 px</strong> para celular. Sem
        banners ativos, a home mostra o destaque padrão.
      </p>

      <div className="flex flex-col gap-4">
        {banners.length === 0 && (
          <div className="rounded border border-dashed p-8 text-center text-sm text-neutral-500">
            Nenhum banner ainda. Adicione o primeiro abaixo.
          </div>
        )}

        {banners.map((banner, index) => {
          const busyDesktop = uploading === `${banner.id}:imageDesktop`;
          const busyMobile = uploading === `${banner.id}:imageMobile`;

          return (
            <div
              key={banner.id}
              className={`rounded border p-3 ${banner.active ? "" : "opacity-60"}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  Banner {index + 1}
                  {!banner.active && (
                    <span className="ml-2 text-xs text-neutral-500">(oculto)</span>
                  )}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Mover para cima"
                    className="cursor-pointer p-1 disabled:cursor-default disabled:opacity-30"
                  >
                    <FiArrowUp size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === banners.length - 1}
                    aria-label="Mover para baixo"
                    className="cursor-pointer p-1 disabled:cursor-default disabled:opacity-30"
                  >
                    <FiArrowDown size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(banner.id)}
                    aria-label="Excluir banner"
                    className="cursor-pointer p-1 text-red-600 hover:text-red-700"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                {/* Computador */}
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-1 text-xs text-neutral-500">
                    <FiImage /> Computador
                  </span>
                  <div className="relative aspect-[2560/980] overflow-hidden rounded bg-tertiary/30">
                    <img
                      src={optimizedImage(banner.imageDesktop, 900)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    {busyDesktop && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm">
                        Enviando...
                      </div>
                    )}
                  </div>
                  <FilePickButton
                    label="Trocar imagem"
                    disabled={uploading !== null}
                    onPick={(file) => replaceImage(banner.id, "imageDesktop", file)}
                  />
                </div>

                {/* Celular */}
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-1 text-xs text-neutral-500">
                    <FiSmartphone /> Celular
                  </span>
                  <div className="relative aspect-[4/5] overflow-hidden rounded bg-tertiary/30">
                    {banner.imageMobile ? (
                      <img
                        src={optimizedImage(banner.imageMobile, 300)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center p-2 text-center text-[11px] text-neutral-500">
                        Opcional
                      </span>
                    )}
                    {busyMobile && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-xs">
                        Enviando...
                      </div>
                    )}
                  </div>
                  <FilePickButton
                    label={banner.imageMobile ? "Trocar" : "Enviar"}
                    disabled={uploading !== null}
                    onPick={(file) => replaceImage(banner.id, "imageMobile", file)}
                  />
                  {banner.imageMobile && (
                    <button
                      type="button"
                      onClick={() => update(banner.id, { imageMobile: "" })}
                      className="cursor-pointer text-xs text-red-600 hover:underline"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  className="min-w-0 flex-1 rounded border px-2 py-1"
                  placeholder="Descrição da imagem (ex: Modelos com conjunto Pulse)"
                  value={banner.alt}
                  onChange={(e) => update(banner.id, { alt: e.target.value })}
                />
                <input
                  className="min-w-0 flex-1 rounded border px-2 py-1"
                  placeholder="Link ao clicar (opcional): /sale"
                  value={banner.link ?? ""}
                  onChange={(e) => update(banner.id, { link: e.target.value })}
                />
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-black"
                    checked={banner.active}
                    onChange={(e) => update(banner.id, { active: e.target.checked })}
                  />
                  Mostrar
                </label>
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-2 border-t bg-secondary py-3">
        <FilePickButton
          label={uploading === "new" ? "Enviando..." : "+ Adicionar banner"}
          disabled={uploading !== null}
          onPick={addBanner}
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || uploading !== null}
          className="cursor-pointer rounded bg-primary px-3 py-1 text-sm text-white disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
        <span className="text-xs text-neutral-500">
          {dirty
            ? "Alterações não salvas"
            : `${activeCount} banner${activeCount === 1 ? "" : "s"} no site`}
        </span>
      </div>
    </div>
  );
}
