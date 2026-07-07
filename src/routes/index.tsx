import { createBrowserRouter } from "react-router-dom";
import { Home } from "../pages/Home/Home";
import { MainLayout } from "../components/layout/MainLayout";
import { Sale } from "../pages/Sale/Sale";
import { ProductPage } from "../pages/ProductPage/ProductPage";
import { ShopNow } from "../pages/ShopNow/ShopNow";
import { Checkout } from "../pages/Checkout/Checkout";
import { ExchangesPage } from "../pages/Replacement/Exchange";
import { PrivacyPolicyPage } from "../pages/PrivacyPolicy/PrivacyPolicyPage";
import { Login } from "../pages/Login/Login";
import { Register } from "../pages/Login/Register";
import { AddProduct } from "../components/AddProduct/AddProduct";
import { PrivateRoute } from "./privateRoute";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/sale",
        element: <Sale />,
      },
      {
        path: "/produto/:slug",
        element: <ProductPage />,
      },
      {
        path: "/shop",
        element: <ShopNow />,
      },
      {
        path: "/checkout",
        element: <Checkout />,
      },
      {
        path: "/trocas",
        element: <ExchangesPage />,
      },
      {
        path: "/privacidade",
        element: <PrivacyPolicyPage />,
      },
      {
        path: "/admin/login",
        element: <Login />,
      },
      {
        path: "/admin/cadastro",
        element: <Register />,
      },
      {
        path: "/admin/addproduto",
        element: (
          <PrivateRoute>
            <AddProduct />
          </PrivateRoute>
        ),
      },
    ],
  },
]);