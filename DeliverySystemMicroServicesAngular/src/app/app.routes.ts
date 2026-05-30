import { Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "login",
    loadComponent: () =>
      import("./shared/login/login.component").then((m) => m.LoginComponent),
  },
  {
    path: "register",
    loadComponent: () =>
      import("./shared/register/register.component").then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: "",
    loadComponent: () =>
      import("./pages/home/home.component").then(
        (m) => m.HomeComponent
      ),
    children: [
      { path: "restaurants", loadComponent: () => import("./pages/restaurants/restaurants.component").then(m => m.RestaurantsComponent) },
      { path: "restaurants/:id/menu", loadComponent: () => import("./pages/menu-items/menu-items.component").then(m => m.MenuItemsComponent) },
      { path: "cart", loadComponent: () => import("./pages/cart/cart.component").then(m => m.CartComponent) },
      { path: "orders", loadComponent: () => import("./pages/orders/orders.component").then(m => m.OrdersComponent) },
      { path: "payment/success", loadComponent: () => import("./pages/payment-success/payment-success.component").then(m => m.PaymentSuccessComponent) },
      { path: "payment/cancel", loadComponent: () => import("./pages/payment-success/payment-success.component").then(m => m.PaymentCancelComponent) },
      { path: "admin/restaurants", loadComponent: () => import("./pages/admin-restaurants/admin-restaurants.component").then(m => m.AdminRestaurantsComponent) },
      { path: "admin/menu-items", loadComponent: () => import("./pages/admin-menu-items/admin-menu-items.component").then(m => m.AdminMenuItemsComponent) },
      { path: "admin/carts", loadComponent: () => import("./pages/admin-carts/admin-carts.component").then(m => m.AdminCartsComponent) },
      { path: "admin/orders", loadComponent: () => import("./pages/admin-orders/admin-orders.component").then(m => m.AdminOrdersComponent) },
      { path: "admin/categories", loadComponent: () => import("./pages/admin-categories/admin-categories.component").then(m => m.AdminCategoriesComponent) },
      { path: "admin/users", loadComponent: () => import("./pages/admin-users/admin-users.component").then(m => m.AdminUsersComponent) },
      { path: "admin/messages", loadComponent: () => import("./pages/admin-messages/admin-messages.component").then(m => m.AdminMessagesComponent) },
      { path: "admin/mails", loadComponent: () => import("./pages/admin-mails/admin-mails.component").then(m => m.AdminMailsComponent) },
      { path: "", loadComponent: () => import("./pages/restaurants/restaurants.component").then(m => m.RestaurantsComponent) },
    ],
  },
  { path: "**", redirectTo: "" },
];
