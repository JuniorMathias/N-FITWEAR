import { useEffect, useState } from "react";
import { createProduct } from "../../services/productService";
import type { ImagesByColor } from "../../services/productService";
import { Link } from "react-router-dom";
import type {
  ProductColor,
  ProductStock,
  BestSellerConfigItem,
} from "../../types/product";
import {
  addCategoryOption,
  addColorOption,
  getProductOptions,
  removeColorOption,
} from "../../services/productOptionsService";

const DEFAULT_SIZES = ["P", "M", "G", "GG"];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function ProductForm() {
  // --- dados básicos ---
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [price, setPrice] = useState("");
  const [featured, setFeatured] = useState(false);
  const [titles, setTitles] = useState<string[]>([]);
  const [customTitle, setCustomTitle] = useState("");
  const [subtitles, setSubtitles] = useState<string[]>([]);
  const [customSubtitle, setCustomSubtitle] = useState("");

  // --- cores e tamanhos ---
  const [colors, setColors] = useState<ProductColor[]>([]);
  const [customColor, setCustomColor] = useState("");
  const [sizes, setSizes] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState("");

  // --- estoque: stock[cor][tamanho] = quantidade ---
  const [stock, setStock] = useState<ProductStock>({});

  // --- imagens por cor ---
  const [imagesByColor, setImagesByColor] = useState<ImagesByColor>({});
  const [previewsByColor, setPreviewsByColor] = useState<
    Record<string, string[]>
  >({});

  // --- promoção ---
  const [saleActive, setSaleActive] = useState(false);
  const [salePercentage, setSalePercentage] = useState("");
  const [saleProgressive, setSaleProgressive] = useState(false);

  // --- destaque (bestSellerConfig) ---
  const [bestSellerConfig, setBestSellerConfig] = useState<
    BestSellerConfigItem[] | null
  >(null);

  // --- estado de envio ---
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  //cores e categorias vindo do banco
  const [availableColors, setAvailableColors] = useState<ProductColor[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  useEffect(() => {
    getProductOptions().then(({ colors, categories }) => {
      setAvailableColors(colors);
      setAvailableCategories(categories);

      // seta a categoria default só se ainda não tiver nenhuma escolhida
      setCategory((prev) => prev || categories[0] || "");
    });
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }
  function addTitle() {
    const trimmed = customTitle.trim();
    if (!trimmed) return;
    setTitles((prev) => [...prev, trimmed]);
    setCustomTitle("");
  }

  function removeTitle(index: number) {
    setTitles((prev) => prev.filter((_, i) => i !== index));
  }

  function addSubtitle() {
    const trimmed = customSubtitle.trim();
    if (!trimmed) return;
    setSubtitles((prev) => [...prev, trimmed]);
    setCustomSubtitle("");
  }

  function removeSubtitle(index: number) {
    setSubtitles((prev) => prev.filter((_, i) => i !== index));
  }

  function toggleColor(color: ProductColor) {
    setColors((prev) => {
      const exists = prev.includes(color);
      const next = exists ? prev.filter((c) => c !== color) : [...prev, color];

      // limpa estoque/imagens/bestSeller da cor removida
      if (exists) {
        setStock((s: any) => {
          const copy = { ...s };
          delete copy[color];
          return copy;
        });
        setImagesByColor((s) => {
          const copy = { ...s };
          delete copy[color];
          return copy;
        });
        setPreviewsByColor((s) => {
          const copy = { ...s };
          delete copy[color];
          return copy;
        });
        setBestSellerConfig((b) => {
          const next = (b ?? []).filter((i) => i.color !== color);
          return next.length > 0 ? next : null;
        });
      }
      return next;
    });
  }

  function toggleSize(size: string) {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  }

  async function addCustomColor() {
    const trimmed = customColor.trim();
    if (!trimmed) return;

    if (!availableColors.includes(trimmed)) {
      setAvailableColors((prev) => [...prev, trimmed]);
      await addColorOption(trimmed);
    }

    toggleColor(trimmed);
    setCustomColor("");
  }

  function handleCategoryChange(value: string) {
    setCategory(value);
  }

  async function confirmCustomCategory() {
    const trimmed = customCategory.trim();
    if (!trimmed) return;

    if (!availableCategories.includes(trimmed)) {
      setAvailableCategories((prev) => [...prev, trimmed]);
      await addCategoryOption(trimmed);
    }

    setCategory(trimmed);
    setCustomCategory("");
  }

  function addCustomSize() {
    const value = customSize.trim().toUpperCase();
    if (value && !sizes.includes(value)) {
      setSizes((prev) => [...prev, value]);
    }
    setCustomSize("");
  }

  function handleStockChange(color: ProductColor, size: string, value: string) {
    const qty = Math.max(0, Number(value) || 0);
    setStock((prev) => ({
      ...prev,
      [color]: {
        ...prev[color],
        [size]: qty,
      },
    }));
  }

  function handleImagesChange(color: ProductColor, files: FileList | null) {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files);

    setImagesByColor((prev) => ({
      ...prev,
      [color]: [...(prev[color] ?? []), ...fileArray],
    }));

    setPreviewsByColor((prev) => ({
      ...prev,
      [color]: [
        ...(prev[color] ?? []),
        ...fileArray.map((f) => URL.createObjectURL(f)),
      ],
    }));
  }

  function removeImage(color: ProductColor, index: number) {
    setImagesByColor((prev) => {
      const updated = [...(prev[color] ?? [])];
      updated.splice(index, 1);
      return { ...prev, [color]: updated };
    });

    setPreviewsByColor((prev) => {
      const updated = [...(prev[color] ?? [])];
      updated.splice(index, 1);
      return { ...prev, [color]: updated };
    });

    // reajusta o destaque (bestSellerConfig) já que os índices mudam
    setBestSellerConfig((prev) => {
      if (!prev) return prev;
      const next = prev
        .filter((b) => !(b.color === color && b.imageIndex === index))
        .map((b) =>
          b.color === color && b.imageIndex > index
            ? { ...b, imageIndex: b.imageIndex - 1 }
            : b,
        );
      return next.length > 0 ? next : null;
    });
  }

  function toggleBestSellerImage(color: ProductColor, imageIndex: number) {
    setBestSellerConfig((prev) => {
      const current = prev ?? [];

      const exists = current.find((i) => i.color === color);

      // Clicou novamente na mesma imagem → remove
      if (exists?.imageIndex === imageIndex) {
        const next = current.filter((i) => i.color !== color);

        return next.length > 0 ? next : null;
      }

      // Selecionou outra imagem dessa cor
      const withoutColor = current.filter((i) => i.color !== color);

      return [...withoutColor, { color, imageIndex }];
    });
  }

  function resetForm() {
    setName("");
    setSlug("");
    setSlugTouched(false);
    setCategory(availableCategories[0] ?? "");
    setCustomCategory("");
    setPrice("");
    setFeatured(false);
    setTitles([]);
    setCustomTitle("");
    setCustomSubtitle("");
    setColors([]);
    setSizes([]);
    setStock({});
    setImagesByColor({});
    setPreviewsByColor({});
    setSaleActive(false);
    setSalePercentage("");
    setSaleProgressive(false);
    setBestSellerConfig([]);
  }

  function validate(): string | null {
    if (!name.trim()) return "Informe o nome do produto.";
    if (!slug.trim()) return "Informe o slug do produto.";
    if (!price || Number(price) <= 0) return "Informe um preço válido.";
    if (colors.length === 0) return "Selecione ao menos uma cor.";
    if (sizes.length === 0) return "Selecione ao menos um tamanho.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessId(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const finalCategory =
        category === "custom" ? customCategory.trim() : category;

      const id = await createProduct({
        name: name.trim(),
        slug: slug.trim(),
        category: finalCategory,
        titles: titles.length > 0 ? titles : undefined,
        subtitles: subtitles.length > 0 ? subtitles : undefined,
        price: Number(price),
        sizes,
        colors,
        featured,
        stock,
        sale: {
          active: saleActive,
          percentage: saleActive ? Number(salePercentage) || 0 : 0,
          progressive: saleProgressive,
        },
        bestSellerConfig: featured ? bestSellerConfig : undefined,
        imagesByColor,
      });

      setSuccessId(id);
      resetForm();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao salvar o produto no Firebase.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteColor(color: ProductColor, e: React.MouseEvent) {
    e.stopPropagation();
    const confirmDelete = window.confirm(
      `Tem certeza que deseja excluir a cor "${color}"? Essa ação não pode ser desfeita.`,
    );
    if (!confirmDelete) return;

    try {
      await removeColorOption(color);
      setAvailableColors((prev) => prev.filter((c) => c !== color));
      setColors((prev) => prev.filter((c) => c !== color));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao excluir a cor.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto p-6 space-y-8 bg-white rounded-2xl shadow-sm border border-neutral-200"
    >
      <div className="flex items-center gap-3 justify-between">
        <h2 className="text-xl font-semibold text-neutral-900">
          Cadastrar produto
        </h2>

        <Link
          to="/admin/produtos"
          className="inline-flex items-center justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          Ver Produtos
        </Link>
      </div>

      {/* --- Dados básicos --- */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Nome do produto
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              placeholder="Conjunto Eleve Duo"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              placeholder="conjunto-eleveduo"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Categoria
            </label>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
            >
              {availableCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="custom">Outra...</option>
            </select>

            {category === "custom" && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  placeholder="Nome da nova categoria"
                />
                <button
                  type="button"
                  onClick={confirmCustomCategory}
                  className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-700 text-sm hover:bg-neutral-200"
                >
                  Adicionar
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Preço (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              placeholder="130.00"
              required
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="rounded border-neutral-300"
          />
          Produto em destaque (featured)
        </label>
        <section className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Títulos (opcional, pode adicionar vários)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                placeholder="Ex: Peça exclusiva da coleção"
              />
              <button
                type="button"
                onClick={addTitle}
                className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-700 text-sm hover:bg-neutral-200"
              >
                Adicionar
              </button>
            </div>

            {titles.length > 0 && (
              <ul className="mt-2 space-y-2">
                {titles.map((t, index) => (
                  <li
                    key={index}
                    className="flex items-start justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-700"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => removeTitle(index)}
                      className="text-neutral-400 hover:text-red-600 text-xs shrink-0"
                      title="Remover título"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Subtítulos (opcional, pode adicionar vários)
            </label>
            <div className="flex gap-2">
              <textarea
                value={customSubtitle}
                onChange={(e) => setCustomSubtitle(e.target.value)}
                rows={2}
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                placeholder="Escreva um subtítulo/parágrafo e clique em Adicionar"
              />
              <button
                type="button"
                onClick={addSubtitle}
                className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-700 text-sm hover:bg-neutral-200 self-start"
              >
                Adicionar
              </button>
            </div>

            {subtitles.length > 0 && (
              <ul className="mt-2 space-y-2">
                {subtitles.map((sub, index) => (
                  <li
                    key={index}
                    className="flex items-start justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-700"
                  >
                    <span>{sub}</span>
                    <button
                      type="button"
                      onClick={() => removeSubtitle(index)}
                      className="text-neutral-400 hover:text-red-600 text-xs shrink-0"
                      title="Remover subtítulo"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </section>

      {/* --- Cores --- */}
      <section className="space-y-2">
        <label className="block text-sm font-medium text-neutral-700">
          Cores disponíveis
        </label>
        <div className="flex flex-wrap gap-2">
          {availableColors.map((color) => (
            <div key={color} className="relative">
              <button
                type="button"
                onClick={() => toggleColor(color)}
                className={`pl-3 pr-6 py-1.5 rounded-full text-sm border transition ${
                  colors.includes(color)
                    ? "bg-neutral-900 text-white border-neutral-900"
                    : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"
                }`}
              >
                {color}
              </button>
              <button
                type="button"
                onClick={(e) => handleDeleteColor(color, e)}
                title={`Excluir cor "${color}"`}
                className={`absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] leading-none w-3.5 h-3.5 flex items-center justify-center rounded-full ${
                  colors.includes(color)
                    ? "text-neutral-400 hover:text-white"
                    : "text-neutral-400 hover:text-neutral-700"
                }`}
              >
                ✕
              </button>
            </div>
          ))}

          {colors
            .filter((c) => !availableColors.includes(c))
            .map((color) => (
              <button
                type="button"
                key={color}
                onClick={() => toggleColor(color)}
                className="px-3 py-1.5 rounded-full text-sm border bg-neutral-900 text-white border-neutral-900"
              >
                {color} ✕
              </button>
            ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={customColor}
            onChange={(e) => setCustomColor(e.target.value)}
            placeholder="Adicionar outra cor"
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
          <button
            type="button"
            onClick={addCustomColor}
            className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-700 text-sm hover:bg-neutral-200"
          >
            Adicionar
          </button>
        </div>
      </section>

      {/* --- Tamanhos --- */}
      <section className="space-y-2">
        <label className="block text-sm font-medium text-neutral-700">
          Tamanhos disponíveis
        </label>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_SIZES.map((size) => (
            <button
              type="button"
              key={size}
              onClick={() => toggleSize(size)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                sizes.includes(size)
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"
              }`}
            >
              {size}
            </button>
          ))}
          {sizes
            .filter((s) => !DEFAULT_SIZES.includes(s))
            .map((size) => (
              <button
                type="button"
                key={size}
                onClick={() => toggleSize(size)}
                className="px-3 py-1.5 rounded-full text-sm border bg-neutral-900 text-white border-neutral-900"
              >
                {size} ✕
              </button>
            ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={customSize}
            onChange={(e) => setCustomSize(e.target.value)}
            placeholder="Adicionar outro tamanho (ex: P, GG)"
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
          <button
            type="button"
            onClick={addCustomSize}
            className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-700 text-sm hover:bg-neutral-200"
          >
            Adicionar
          </button>
        </div>
      </section>

      {/* --- Estoque por cor x tamanho --- */}
      {colors.length > 0 && sizes.length > 0 && (
        <section className="space-y-3">
          <label className="block text-sm font-medium text-neutral-700">
            Estoque por cor e tamanho
          </label>
          <div className="overflow-x-auto border border-neutral-200 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-neutral-600">
                    Cor
                  </th>
                  {sizes.map((size) => (
                    <th
                      key={size}
                      className="text-left px-3 py-2 font-medium text-neutral-600"
                    >
                      {size}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {colors.map((color) => (
                  <tr key={color} className="border-t border-neutral-200">
                    <td className="px-3 py-2 font-medium text-neutral-700">
                      {color}
                    </td>
                    {sizes.map((size) => (
                      <td key={size} className="px-3 py-2">
                        <input
                          type="number"
                          min="1"
                          value={stock[color]?.[size] ?? 0}
                          onChange={(e) =>
                            handleStockChange(color, size, e.target.value)
                          }
                          className="w-20 rounded-md border border-neutral-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* --- Imagens por cor --- */}
      {colors.length > 0 && (
        <section className="space-y-4">
          <label className="block text-sm font-medium text-neutral-700">
            Imagens por cor
          </label>
          {colors.map((color) => (
            <div
              key={color}
              className="border border-neutral-200 rounded-lg p-3 space-y-2"
            >
              <p className="text-sm font-medium text-neutral-700 capitalize">
                {color}
              </p>
              <input
                type="file"
                accept="image/*"
                multiple
                required={!((imagesByColor[color]?.length ?? 0) > 0)}
                onChange={(e) => {
                  handleImagesChange(color, e.target.files);
                  e.target.value = ""; // permite selecionar de novo sem "travar"
                }}
                className="text-sm"
              />
              <p className="text-xs text-neutral-400">
                Selecione várias de uma vez (segure Ctrl ou Cmd no seletor) ou
                adicione em várias vezes — as fotos vão se somando.
              </p>

              {previewsByColor[color]?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {previewsByColor[color].map((src, index) => (
                    <div key={src} className="relative">
                      <button
                        type="button"
                        onClick={() => toggleBestSellerImage(color, index)}
                        className={`relative rounded-md overflow-hidden border-2 block ${
                          (bestSellerConfig ?? []).find(
                            (b) => b.color === color && b.imageIndex === index,
                          )
                            ? "border-amber-500"
                            : "border-transparent"
                        }`}
                        title={
                          featured
                            ? "Clique para usar como imagem de destaque"
                            : undefined
                        }
                      >
                        <img
                          src={src}
                          alt={`${color} ${index}`}
                          className="w-16 h-16 object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(color, index)}
                        title="Remover esta foto"
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-neutral-900 text-white text-[10px] leading-none hover:bg-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {featured && (
                <p className="text-xs text-neutral-400">
                  Clique em uma imagem para marcá-la como destaque desta cor.
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* --- Promoção --- */}
      <section className="space-y-3">
        <label className="flex items-center gap-2 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={saleActive}
            onChange={(e) => setSaleActive(e.target.checked)}
            className="rounded border-neutral-300"
          />
          Produto em promoção
        </label>

        {saleActive && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Percentual de desconto (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={salePercentage}
                onChange={(e) => setSalePercentage(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-neutral-700 mt-6">
              <input
                type="checkbox"
                checked={saleProgressive}
                onChange={(e) => setSaleProgressive(e.target.checked)}
                className="rounded border-neutral-300"
              />
              Desconto progressivo
            </label>
          </div>
        )}
      </section>

      {/* --- Feedback --- */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">
          {error}
        </div>
      )}
      {successId && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3">
          Produto salvo com sucesso! (id: {successId})
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-neutral-900 text-white py-2.5 text-sm font-medium hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {submitting ? "Salvando..." : "Salvar produto"}
      </button>
    </form>
  );
}
