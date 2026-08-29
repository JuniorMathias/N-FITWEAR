import { RouterProvider } from "react-router-dom";
import { ShopProvider } from "./components/ShopFilter/ShopContext";
import { CartProvider } from "./components/Cart/CartContext";
import { ToastProvider } from "./components/ui/Toast/ToastContext";

import { router } from "./routes";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <ShopProvider>
      <CartProvider>
        <ToastProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </ToastProvider>
      </CartProvider>
    </ShopProvider>
  );
}

export default App;