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
import ProductForm from "../components/AddProduct/ProductForm";
import ProductEditForm from "../components/EditProduct/ProductEditForm";
import ProductsAdminList from "../components/Admin/ProductsAdminList";
import { PrivateRoute } from "./privateRoute";
import DiscountAdminForm from "../components/Admin/DiscountAdminForm";
import { PublicOnlyRoute } from "./publicOnlyRoute";
import { Atacado } from "../pages/Atacado/Atacado";
import { CouponPage } from "../pages/Coupon/CouponPage";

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
        path: "/atacado",
        element: <Atacado />,
      },
      {
        path: "/admin/login",
        element: (
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        ),
      },
      {
        path: "/admin/cadastro",
        element: (
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        ),
      },
      {
        path: "/admin/produtos",
        element: (
          <PrivateRoute>
            <ProductsAdminList />
          </PrivateRoute>
        ),
      },
      {
        path: "/admin/addproduto",
        element: (
          <PrivateRoute>
            <ProductForm />
          </PrivateRoute>
        ),
      },
      {
        path: "/admin/editproduto/:id",
        element: (
          <PrivateRoute>
            <ProductEditForm />
          </PrivateRoute>
        ),
      },
      {
        path: "/admin/descontos",
        element: (
          <PrivateRoute>
            <DiscountAdminForm />
          </PrivateRoute>
        ),
      },
      {
        path: "/admin/cupom",
        element: (
          <PrivateRoute>
            <CouponPage />
          </PrivateRoute>
        ),
      },
    ],
  },
]);
