import { getProductImage } from "../../utils/getProductImage";
import { useCart } from "./CartContext";
import { Link } from "react-router-dom";
import { FaRegTrashCan } from "react-icons/fa6";
import { capitalize } from "../../utils/capitalize";

interface CartModalProps {
  open: boolean;
  onClose: () => void;
}

export function CartModal({ open, onClose }: CartModalProps) {
  const {
    items,
    totalItems,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();

  if (!open) return null;

  return (
    <>
      {/* BACKDROP */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 z-40"
      />

      {/* MODAL */}
      <div className="fixed right-4 top-20 w-[360px] bg-white shadow-2xl z-50 rounded-lg overflow-hidden flex flex-col">

        {/* HEADER */}
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-semibold">
            Carrinho ({totalItems})
          </h2>

          <button
            onClick={onClose}
            className="text-sm"
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div className="max-h-72 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-sm text-gray-500">
              Seu carrinho está vazio
            </p>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.color}-${item.size}`}
                className="flex gap-3"
              >
                {/* IMAGE */}
                <img
                  src={getProductImage(
                    item.product,
                    item.color
                  )}
                  alt={item.product.name}
                  className="w-14 h-14 object-cover rounded-md border"
                />

                {/* INFO */}
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {item.product.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {capitalize(item.color)} / {item.size}
                  </p>

                  <div className="flex items-center gap-2 mt-2">
                    <button
                      className="px-2 border"
                      onClick={() =>
                        decreaseQuantity(
                          item.product.id,
                          item.color,
                          item.size ?? ""
                        )
                      }
                    >
                      -
                    </button>

                    <span className="text-sm">
                      {item.quantity}
                    </span>

                    <button
                      className="px-2 border"
                      onClick={() =>
                        increaseQuantity(
                          item.product.id,
                          item.color,
                          item.size ?? ""
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* REMOVE */}
                <button
                  onClick={() =>
                    removeItem(
                      item.product.id,
                      item.color,
                      item.size ?? ""
                    )
                  }
                  className="text-xs text-red-500 cursor-pointer"
                >
                  <FaRegTrashCan />
                </button>
              </div>
            ))
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t p-4 space-y-2">
          <Link
            to="/checkout"
            onClick={onClose}
            className="block w-full bg-black text-white py-2 text-center text-sm"
          >
            Finalizar compra
          </Link>
        </div>
      </div>
    </>
  );
}