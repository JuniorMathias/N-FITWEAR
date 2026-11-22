import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById } from "../../services/productsQuery";
import { updateProduct, deleteProduct } from "../../services/productService";
import type { ImagesByColor } from "../../services/productService";
import { Link } from "react-router-dom";
import type {
  Product,
  ProductColor,
  ProductStock,
  BestSellerConfigItem,
  ProductImageGroup,
} from "../../types/product";
import {
  addCategoryOption,
  addColorOption,
  getProductOptions,
} from "../../services/productOptionsService";

const DEFAULT_SIZES = ["P", "M", "G", "GG"];

export default function ProductEditForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // --- carregamento inicial ---
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // --- dados básicos ---
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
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

  // --- estoque ---
  const [stock, setStock] = useState<ProductStock>({});

  // --- imagens: existentes (já no Cloudinary) + novas (arquivos locais) ---
  const [existingGallery, setExistingGallery] = useState<ProductImageGroup[]>(
    [],
  );
  const [newImagesByColor, setNewImagesByColor] = useState<ImagesByColor>({});
  const [newPreviewsByColor, setNewPreviewsByColor] = useState<
    Record<string, string[]>
  >({});

  // --- promoção ---
  const [saleActive, setSaleActive] = useState(false);
  const [salePercentage, setSalePercentage] = useState("");
  const [saleProgressive, setSaleProgressive] = useState(false);

  // --- destaque ---
  const [bestSellerConfig, setBestSellerConfig] = useState<
    BestSellerConfigItem[]
  >([]);

  // --- envio ---
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;

    getProductById(id).then((product) => {
      if (!product) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      hydrateForm(product);
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function hydrateForm(product: Product) {
    setName(product.name);
    setSlug(product.slug);
    setTitles(product.titles ?? []);
    setSubtitles(product.subtitles ?? []);

    if (availableCategories.includes(product.category)) {
      setCategory(product.category);
    } else {
      setCategory("custom");
      setCustomCategory(product.category);
    }

    setPrice(String(product.price));
    setFeatured(product.featured ?? false);
    setColors(product.colors ?? []);
    setSizes(product.sizes ?? []);
    setStock(product.stock ?? {});
    setExistingGallery(product.gallery ?? []);
    setSaleActive(product.sale?.active ?? false);
    setSalePercentage(
      product.sale?.percentage ? String(product.sale.percentage) : "",
    );
    setSaleProgressive(product.sale?.progressive ?? false);
    setBestSellerConfig(product.bestSellerConfig ?? []);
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
      if (exists) {
        setStock((s) => {
          const copy = { ...s };
          delete copy[color];
          return copy;
        });
        setExistingGallery((g) => g.filter((item) => item.color !== color));
        setNewImagesByColor((s) => {
          const copy = { ...s };
          delete copy[color];
          return copy;
        });
        setNewPreviewsByColor((s) => {
          const copy = { ...s };
          delete copy[color];
          return copy;
        });
        setBestSellerConfig((b) => b.filter((i) => i.color !== color));
        return prev.filter((c) => c !== color);
      }
      return [...prev, color];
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
      [color]: { ...prev[color], [size]: qty },
    }));
  }

  function handleNewImagesChange(color: ProductColor, files: FileList | null) {
    if (!files) return;
    const fileArray = Array.from(files);

    setNewImagesByColor((prev) => ({ ...prev, [color]: fileArray }));
    setNewPreviewsByColor((prev) => ({
      ...prev,
      [color]: fileArray.map((f) => URL.createObjectURL(f)),
    }));
  }

  /** Remove uma imagem já existente (só localmente — só efetiva ao salvar). */
  function removeExistingImage(color: ProductColor, imageUrl: string) {
    setExistingGallery((prev) =>
      prev.map((group) =>
        group.color === color
          ? { ...group, images: group.images.filter((img) => img !== imageUrl) }
          : group,
      ),
    );
  }

  function existingImagesForColor(color: ProductColor): string[] {
    return existingGallery.find((g) => g.color === color)?.images ?? [];
  }

  function toggleBestSellerExisting(color: ProductColor, imageIndex: number) {
    setBestSellerConfig((prev) => {
      const exists = prev.find((i) => i.color === color);
      if (exists?.imageIndex === imageIndex) {
        return prev.filter((i) => i.color !== color);
      }
      return [...prev.filter((i) => i.color !== color), { color, imageIndex }];
    });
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
    setSuccess(false);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!id) return;

    setSubmitting(true);
    try {
      const finalCategory =
        category === "custom" ? customCategory.trim() : category;

      await updateProduct(id, {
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
        existingGallery,
        imagesByColor: newImagesByColor,
      });

      setSuccess(true);
      setNewImagesByColor({});
      setNewPreviewsByColor({});
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Erro ao salvar as alterações.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!id) return;

    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setDeleting(true);
    setError(null);
    try {
      await deleteProduct(id);
      navigate("/admin/produtos"); // ajuste para a rota da sua listagem
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Erro ao excluir o produto.",
      );
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (loading) {
    return (
      <p className="text-center text-neutral-500 py-10">
        Carregando produto...
      </p>
    );
  }

  if (notFound) {
    return (
      <p className="text-center text-neutral-500 py-10">
        Produto não encontrado.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto p-6 space-y-8 bg-white rounded-2xl shadow-sm border border-neutral-200"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">
            Editar produto
          </h2>
          <p className="text-sm text-neutral-500 mt-1">{name}</p>
        </div>

        <Link
          to="/admin/produtos"
          className="inline-flex items-center justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          Ver Produtos
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition ${
            confirmDelete
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-red-50 text-red-600 hover:bg-red-100"
          } disabled:opacity-50`}
        >
          {deleting
            ? "Excluindo..."
            : confirmDelete
              ? "Confirmar exclusão?"
              : "Excluir produto"}
        </button>
      </div>

      {confirmDelete && !deleting && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 flex items-center justify-between gap-4">
          <span>Essa ação não pode ser desfeita. Tem certeza?</span>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="text-red-600 underline shrink-0"
          >
            Cancelar
          </button>
        </div>
      )}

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
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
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
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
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

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">
            Título de destaque (opcional)
          </label>
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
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

      {/* --- Cores --- */}
      <section className="space-y-2">
        <label className="block text-sm font-medium text-neutral-700">
          Cores disponíveis
        </label>
        <div className="flex flex-wrap gap-2">
          {[...new Set([...availableColors, ...colors])].map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => toggleColor(c)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                colors.includes(c)
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"
              }`}
            >
              {c}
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
          {[...new Set([...DEFAULT_SIZES, ...sizes])].map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => toggleSize(s)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                sizes.includes(s)
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={customSize}
            onChange={(e) => setCustomSize(e.target.value)}
            placeholder="Adicionar outro tamanho"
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

      {/* --- Estoque --- */}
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
                          min="0"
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

      {/* --- Imagens --- */}
      {colors.length > 0 && (
        <section className="space-y-4">
          <label className="block text-sm font-medium text-neutral-700">
            Imagens por cor
          </label>
          {colors.map((color) => {
            const existing = existingImagesForColor(color);
            return (
              <div
                key={color}
                className="border border-neutral-200 rounded-lg p-3 space-y-3"
              >
                <p className="text-sm font-medium text-neutral-700 capitalize">
                  {color}
                </p>

                {existing.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-neutral-400">
                      Fotos já cadastradas (✕ remove, clique na foto marca como
                      destaque):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {existing.map((src, index) => (
                        <div key={src} className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              toggleBestSellerExisting(color, index)
                            }
                            className={`rounded-md overflow-hidden border-2 ${
                              bestSellerConfig.find(
                                (b) =>
                                  b.color === color && b.imageIndex === index,
                              )
                                ? "border-amber-500"
                                : "border-transparent"
                            }`}
                          >
                            <img
                              src={src}
                              alt={`${color} ${index}`}
                              className="w-16 h-16 object-cover"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeExistingImage(color, src)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center"
                            title="Remover imagem"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs text-neutral-400 mb-1">
                    Adicionar novas fotos:
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) =>
                      handleNewImagesChange(color, e.target.files)
                    }
                    className="text-sm"
                  />
                  {newPreviewsByColor[color]?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {newPreviewsByColor[color].map((src) => (
                        <img
                          key={src}
                          src={src}
                          alt={`novo ${color}`}
                          className="w-16 h-16 object-cover rounded-md border border-neutral-200"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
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
      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3">
          Alterações salvas com sucesso!
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-neutral-900 text-white py-2.5 text-sm font-medium hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {submitting ? "Salvando..." : "Salvar alterações"}
      </button>
    </form>
  );
}
