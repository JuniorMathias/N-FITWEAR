import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../../hooks/useProducts";
import { calculateTotalQuantity } from "../../services/productService";

export default function ProductsAdminList() {
  const { products, loading } = useProducts();
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.slug.toLowerCase().includes(term)
    );
  }, [products, search]);

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">
            Produtos
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            {loading
              ? "Carregando..."
              : `${products.length} produto${products.length === 1 ? "" : "s"} cadastrado${products.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <div>
          <Link
          to="/admin/cupom"
          className="inline-flex items-center mr-2 justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          Cupons
        </Link>

         <Link
          to="/admin/descontos"
          className="inline-flex items-center mr-2 justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          Tabela Descontos
        </Link>

        <Link
          to="/admin/addproduto"
          className="inline-flex items-center justify-center rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-neutral-800 transition"
        >
          + Novo produto
        </Link>
         </div>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome, categoria ou slug..."
        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
      />

      <div className="border border-neutral-200 rounded-xl overflow-hidden">
        {loading ? (
          <p className="text-sm text-neutral-500 px-4 py-8 text-center">
            Carregando produtos...
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-sm text-neutral-500 px-4 py-8 text-center">
            {products.length === 0
              ? "Nenhum produto cadastrado ainda."
              : "Nenhum produto encontrado para essa busca."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-300 text-neutral-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Foto</th>
                  <th className="text-left px-4 py-3 font-medium">Nome</th>
                  <th className="text-left px-4 py-3 font-medium">
                    Categoria
                  </th>
                  <th className="text-left px-4 py-3 font-medium">Preço</th>
                  <th className="text-left px-4 py-3 font-medium">
                    Estoque
                  </th>
                  <th className="text-left px-4 py-3 font-medium">
                    Destaque
                  </th>
                  <th className="text-right px-4 py-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const cover =
                    product.gallery?.[0]?.images?.[0] ?? undefined;
                  const totalStock = product.stock
                    ? calculateTotalQuantity(product.stock)
                    : product.quantity ?? 0;

                  return (
                    <tr
                      key={product.id}
                      className="border-t border-neutral-200"
                    >
                      <td className="px-4 py-3">
                        {cover ? (
                          <img
                            src={cover}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-md border border-neutral-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] text-neutral-400">
                            sem foto
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-neutral-800">
                        {product.name}
                        <div className="text-xs text-neutral-400">
                          {product.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-neutral-600 capitalize">
                        {product.category}
                      </td>
                      <td className="px-4 py-3 text-neutral-600">
                        R$ {product.price.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            totalStock === 0
                              ? "text-red-600 font-medium"
                              : "text-neutral-600"
                          }
                        >
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {product.featured ? (
                          <span className="inline-flex items-center rounded-full bg-amber-50 text-amber-700 text-xs px-2 py-1 font-medium">
                            Destaque
                          </span>
                        ) : (
                          <span className="text-neutral-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/editproduto/${product.id}`}
                          className="inline-flex items-center rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition"
                        >
                          Editar
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
