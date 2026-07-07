import { RouterProvider } from "react-router-dom";
import { ShopProvider } from "./components/ShopFilter/ShopContext";
import { CartProvider } from "./components/Cart/CartContext";
import { ToastProvider } from "./components/ui/Toast/ToastContext";

import { router } from "./routes";

function App() {
  return (
    <ShopProvider>
      <CartProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </CartProvider>
    </ShopProvider>
  );
}

export default App;