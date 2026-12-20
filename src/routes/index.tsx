import { createBrowserRouter, Navigate } from "react-router-dom";
import { Home } from "../pages/Home/Home";
import { MainLayout } from "../components/layout/MainLayout";
import { Sale } from "../pages/Sale/Sale";
import { ProductPage } from "../pages/ProductPage/ProductPage";
import { ShopNow } from "../pages/ShopNow/ShopNow";
import { Checkout } from "../pages/Checkout/Checkout";
import { ExchangesPage } from "../pages/Replacement/Exchange";
import { PrivacyPolicyPage } from "../pages/PrivacyPolicy/PrivacyPolicyPage";
import { Login } from "../pages/Login/Login";
import ProductForm from "../components/AddProduct/ProductForm";
import ProductEditForm from "../components/EditProduct/ProductEditForm";
import ProductsAdminList from "../components/Admin/ProductsAdminList";
import { PrivateRoute } from "./privateRoute";
import DiscountAdminForm from "../components/Admin/DiscountAdminForm";
import { PublicOnlyRoute } from "./publicOnlyRoute";
import { Atacado } from "../pages/Atacado/Atacado";
import { CouponPage } from "../pages/Coupon/CouponPage";
import AnnouncementAdminForm from "../components/Admin/AnnouncementAdminForm";
import BannerAdminForm from "../components/Admin/BannerAdminForm";
import { AdminLayout } from "../components/Admin/AdminLayout";
import HomeOrganizer from "../components/Admin/HomeOrganizer";
import EventsAdminList from "../components/Admin/Events/EventsAdminList";
import EventAdminForm from "../components/Admin/Events/EventAdminForm";
import EventParticipants from "../components/Admin/Events/EventParticipants";
import TeamAdmin from "../components/Admin/TeamAdmin";
import { EventPage } from "../pages/Event/EventPage";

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
        path: "/evento",
        element: <EventPage />,
      },
      {
        path: "/evento/:slug",
        element: <EventPage />,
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
        // Cadastro público fechado: novas contas são criadas em Admin › Equipe
        path: "/admin/cadastro",
        element: <Navigate to="/admin/login" replace />,
      },
      {
        // Páginas do painel: protegidas e com a barra lateral
        element: (
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        ),
        children: [
          { path: "/admin/produtos", element: <ProductsAdminList /> },
          { path: "/admin/addproduto", element: <ProductForm /> },
          { path: "/admin/editproduto/:id", element: <ProductEditForm /> },
          { path: "/admin/descontos", element: <DiscountAdminForm /> },
          { path: "/admin/banners", element: <BannerAdminForm /> },
          { path: "/admin/avisos", element: <AnnouncementAdminForm /> },
          { path: "/admin/cupom", element: <CouponPage /> },
          { path: "/admin/organizar", element: <HomeOrganizer /> },
          { path: "/admin/eventos", element: <EventsAdminList /> },
          { path: "/admin/eventos/novo", element: <EventAdminForm /> },
          { path: "/admin/eventos/:id/editar", element: <EventAdminForm /> },
          { path: "/admin/eventos/:id/participantes", element: <EventParticipants /> },
          { path: "/admin/equipe", element: <TeamAdmin /> },
        ],
      },
    ],
  },
]);
