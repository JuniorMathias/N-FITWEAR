import { useState, useEffect } from "react";
import { getCategories, getOrCreateCategory } from "../../firebase/categories";
import { getColors, getOrCreateColor } from "../../firebase/colors";
import { createProduct } from "../../firebase/products";
import { getSizes, getOrCreateSize } from "../../firebase/sizes";
import { FormButton } from "../ui/Button/FormButton";
import { CheckboxGroup } from "../ui/checkbox/CheckboxGroup";
import { InputField } from "../ui/Input/InputField";
import { TagsInput } from "../ui/Input/TagsInput";
import { SelectBoolean } from "../ui/Select/SelectBoolean";
import { useToast } from "../ui/Toast/ToastContext";
import { uploadImage } from "../../firebase/storage";

export function AddProduct() {
  const { addToast } = useToast();

  const [categories, setCategories] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [sizes, setSizes] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    categoryId: "",
    price: "",
    quantity: "",
    discount: {
      active: false,
      percentage: "",
      progressive: false,
    },
    colorIds: [] as string[],
    sizeIds: [] as string[],
    colorText: "",
    sizeText: "",
    images: [] as File[],
  });

  useEffect(() => {
    async function load() {
      try {
        const [cats, cols, sizs] = await Promise.all([
          getCategories(),
          getColors(),
          getSizes(),
        ]);

        setCategories(cats);
        setColors(cols);
        setSizes(sizs);
      } catch (err) {
        console.error(err);
      }
    }

    load();
  }, []);

  function resetForm() {
    setForm({
      name: "",
      slug: "",
      categoryId: "",
      price: "",
      quantity: "",
      discount: {
        active: false,
        percentage: "",
        progressive: false,
      },
      colorIds: [],
      sizeIds: [],
      colorText: "",
      sizeText: "",
      images: [],
    });
  }

  function handleImagesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;

    setForm((prev) => ({
      ...prev,
      images: [...prev.images, ...Array.from(files)],
    }));
  }

  function removeImage(index: number) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const colorNames =
        form.colorText.length > 0
          ? form.colorText.split(",")
          : form.colorIds;

      const sizeNames =
        form.sizeText.length > 0
          ? form.sizeText.split(",")
          : form.sizeIds;

      const categoryId = await getOrCreateCategory(form.categoryId);

      const colorIds = await Promise.all(
        colorNames.map((c) => getOrCreateColor(c.trim()))
      );

      const sizeIds = await Promise.all(
        sizeNames.map((s) => getOrCreateSize(s.trim()))
      );

      // 🔥 AQUI ESTÁ O FIX (dentro do submit)
      const uploadedImages = await Promise.all(
        form.images.map((file) => uploadImage(file))
      );

      await createProduct({
        name: form.name,
        slug: form.slug,
        categoryId,
        price: Number(form.price),
        quantity: Number(form.quantity),
        discount: {
          active: form.discount.active,
          percentage: Number(form.discount.percentage),
          progressive: form.discount.progressive,
        },
        colorIds,
        sizeIds,
        imageUrls: uploadedImages,
      });

      addToast("Produto criado com sucesso!", "success");
      resetForm();
    } catch (err) {
      console.error(err);
      addToast("Erro ao criar produto", "error");
    }
  }

  return (
    <div className="flex justify-center mt-20">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-4xl bg-white p-8 rounded-2xl shadow-lg space-y-10"
      >
        {/* HEADER */}
        <div className="text-center">
          <h1 className="text-2xl font-bold">Criar Produto</h1>
          <p className="text-gray-500 text-sm">
            Preencha os dados abaixo para cadastrar um novo produto
          </p>
        </div>

        {/* DADOS BÁSICOS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField label="Nome" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <InputField label="Slug" value={form.slug} onChange={(v) => setForm({ ...form, slug: v })} />
          <InputField label="Preço" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
          <InputField label="Quantidade" value={form.quantity} onChange={(v) => setForm({ ...form, quantity: v })} />
        </div>

        {/* CATEGORIA */}
        <section className="space-y-4">
          <h2 className="font-semibold text-gray-700">Categoria</h2>

          <InputField
            label="Categoria (texto ou ID)"
            value={form.categoryId}
            onChange={(v) => setForm({ ...form, categoryId: v })}
          />

          <CheckboxGroup
            label="Selecionar categoria existente"
            options={categories}
            selected={form.categoryId ? [form.categoryId] : []}
            onChange={(v) =>
              setForm({ ...form, categoryId: v[0] || "" })
            }
          />
        </section>

        {/* CORES */}
        <section className="space-y-4">
          <h2 className="font-semibold text-gray-700">Cores</h2>

          <TagsInput
            label="Adicionar cores manualmente"
            value={form.colorText}
            onChange={(v) => setForm({ ...form, colorText: v })}
          />

          <CheckboxGroup
            label="Cores disponíveis"
            options={colors}
            selected={form.colorIds}
            onChange={(v) => setForm({ ...form, colorIds: v })}
          />
        </section>

        {/* TAMANHOS */}
        <section className="space-y-4">
          <h2 className="font-semibold text-gray-700">Tamanhos</h2>

          <TagsInput
            label="Adicionar tamanhos manualmente"
            value={form.sizeText}
            onChange={(v) => setForm({ ...form, sizeText: v })}
          />

          <CheckboxGroup
            label="Tamanhos disponíveis"
            options={sizes}
            selected={form.sizeIds}
            onChange={(v) => setForm({ ...form, sizeIds: v })}
          />
        </section>

        {/* DESCONTO */}
        <section className="space-y-4">
          <h2 className="font-semibold text-gray-700">Desconto</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SelectBoolean
              label="Progressivo"
              value={form.discount.progressive}
              onChange={(v) =>
                setForm({
                  ...form,
                  discount: { ...form.discount, progressive: v },
                })
              }
            />

            <InputField
              label="Percentual"
              value={form.discount.percentage}
              onChange={(v) =>
                setForm({
                  ...form,
                  discount: { ...form.discount, percentage: v },
                })
              }
            />
          </div>
        </section>

        {/* IMAGENS */}
        <section className="space-y-4">
          <h2 className="font-semibold text-gray-700">
            Imagens do produto
          </h2>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImagesChange}
            className="block w-full text-sm text-gray-500
      file:mr-4 file:py-2 file:px-4
      file:rounded-lg file:border-0
      file:text-sm file:font-semibold
      file:bg-blue-50 file:text-blue-700
      hover:file:bg-blue-100"
          />

          {form.images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              {form.images.map((img, index) => (
                <div
                  key={index}
                  className="relative group border rounded-lg overflow-hidden"
                >
                  <img
                    src={URL.createObjectURL(img)}
                    className="h-28 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="flex justify-end pt-4">
          <FormButton>Criar Produto</FormButton>
        </div>
      </form>
    </div>
  );
}