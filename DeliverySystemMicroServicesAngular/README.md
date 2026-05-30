# DeliverySystemMicroServicesAngular

Frontend web application for a multi-restaurant food delivery system built with Angular 20. Features customer ordering, admin dashboard, WhatsApp notifications, email delivery, and Stripe payment integration.

## Key Features

### For Customers
- Browse restaurants and their menus
- Add items to shopping cart with quantity control
- Place orders with delivery address and reference
- Pay via Stripe checkout (redirect)
- View order history and status
- User registration and login with JWT authentication

### For Administrators
- Manage restaurants (create, update, deactivate)
- Manage menu items and categories
- View all user carts
- Manage orders (confirm, update status, cancel)
- Send WhatsApp messages and emails to customers
- Link WhatsApp session via QR code scanning
- User management (create, deactivate)

## Technology Stack

| Technology | Version |
|-----------|---------|
| Angular | 20.1 |
| TypeScript | 5.8 |
| Bootstrap | 5.3 |
| PrimeNG | 17 |
| PrimeIcons | 7 |
| RxJS | 7.8 |
| jwt-decode | 4 |

## Project Structure

```
src/
├── app/
│   ├── guards/          # AuthGuard (JWT token validation, role checking)
│   ├── interceptors/    # AuthInterceptor (attaches Bearer token to requests)
│   ├── interfaces/      # TypeScript interfaces (cart, order, menu-item, etc.)
│   ├── pages/           # Page components
│   │   ├── cart/                # Shopping cart view
│   │   ├── home/                # Main layout with navbar
│   │   ├── menu-items/          # Restaurant menu items
│   │   ├── orders/              # Customer order history
│   │   ├── payment-cancel/      # Payment cancellation page
│   │   ├── payment-success/     # Payment success page
│   │   ├── restaurants/         # Restaurant listing
│   │   ├── admin-carts/         # Admin: all user carts
│   │   ├── admin-categories/    # Admin: menu categories
│   │   ├── admin-delivery/      # Admin: delivery management
│   │   ├── admin-mails/         # Admin: email sending
│   │   ├── admin-menu-items/    # Admin: menu item CRUD
│   │   ├── admin-messages/      # Admin: WhatsApp connection & messages
│   │   ├── admin-orders/        # Admin: order management
│   │   ├── admin-restaurants/   # Admin: restaurant CRUD
│   │   └── admin-users/         # Admin: user management
│   ├── services/        # HTTP services (cart, order, restaurant, etc.)
│   ├── shared/          # Shared components (navbar, footer, login, register)
│   └── app.routes.ts    # Route configuration (lazy-loaded)
├── environments/        # Environment config (API URL)
├── assets/              # Static assets (images, favicon)
├── index.html
├── main.ts
└── styles.css
```

## Pages & Routes

| Route | Component | Access | Description |
|-------|-----------|--------|-------------|
| `/` | RestaurantsComponent | Public | Restaurant listing (default) |
| `/login` | LoginComponent | Public | User login |
| `/register` | RegisterComponent | Public | User registration |
| `/restaurants` | RestaurantsComponent | Public | Browse restaurants |
| `/restaurants/:id/menu` | MenuItemsComponent | Public | Restaurant menu |
| `/cart` | CartComponent | Customer | Shopping cart |
| `/orders` | OrdersComponent | Customer | Order history |
| `/payment/success` | PaymentSuccessComponent | Customer | Payment success |
| `/payment/cancel` | PaymentCancelComponent | Customer | Payment cancelled |
| `/admin/restaurants` | AdminRestaurantsComponent | Admin | Manage restaurants |
| `/admin/menu-items` | AdminMenuItemsComponent | Admin | Manage menu items |
| `/admin/categories` | AdminCategoriesComponent | Admin | Manage categories |
| `/admin/carts` | AdminCartsComponent | Admin | View all carts |
| `/admin/orders` | AdminOrdersComponent | Admin | Manage orders |
| `/admin/users` | AdminUsersComponent | Admin | Manage users |
| `/admin/messages` | AdminMessagesComponent | Admin | WhatsApp messaging |
| `/admin/mails` | AdminMailsComponent | Admin | Email sending |
| `/admin/delivery` | AdminDeliveryComponent | Admin | Delivery management |

## Services

| Service | Base Endpoint | Description |
|---------|--------------|-------------|
| `CartService` | `/api/cart` | Cart CRUD, checkout |
| `CategoryService` | `/api/categories` | Menu categories |
| `MenuItemService` | `/api/menuitems` | Menu items CRUD |
| `MessageService` | `/api/messages` | WhatsApp & email messages |
| `OrderService` | `/api/orders` | Order management |
| `RestaurantService` | `/api/restaurants` | Restaurant CRUD |
| `UserService` | `/api/auth` | Login, register, profile |
| `UserAdminService` | `/api/users` | Admin user management |
| `AppService` | — | App-level state |

## Setup & Installation

### Prerequisites

- Node.js 18+
- Angular CLI 20 (`npm install -g @angular/cli`)
- Backend API running at `http://localhost:5000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
# Opens at http://localhost:4200
```

### Configuration

Edit `src/environments/environment.ts` and `environment.development.ts`:

```typescript
export const environment = {
  urlAPI: "http://localhost:5000/api/",
};
```

## Running

```bash
# Development server (opens browser)
npm start

# Build for production
npm run build

# Run tests
npm test
```

## Screenshots

| | | |
|---|---|---|
| <kbd><img src="img/01.png" width="60%" height="90%" alt="01"></kbd> | <kbd><img src="img/02.png" width="60%" height="90%" alt="02"></kbd> | <kbd><img src="img/03.png" width="90%" height="90%" alt="03"></kbd> |
| <kbd><img src="img/04.png" width="80%" height="90%" alt="04"></kbd> | <kbd><img src="img/05.png" width="60%" height="90%" alt="05"></kbd> | <kbd><img src="img/06.png" width="90%" height="90%" alt="06"></kbd> |
| <kbd><img src="img/07.png" width="90%" height="90%" alt="07"></kbd> | <kbd><img src="img/08.png" width="60%" height="90%" alt="08"></kbd> | <kbd><img src="img/09.png" width="90%" height="90%" alt="09"></kbd> |
| <kbd><img src="img/10.png" width="90%" height="90%" alt="10"></kbd> | <kbd><img src="img/11.png" width="90%" height="90%" alt="11"></kbd> | <kbd><img src="img/12.png" width="60%" height="90%" alt="12"></kbd> |
| <kbd><img src="img/13.png" width="90%" height="90%" alt="13"></kbd> | <kbd><img src="img/14.png" width="90%" height="90%" alt="14"></kbd> | <kbd><img src="img/15.png" width="60%" height="90%" alt="15"></kbd> |
| <kbd><img src="img/16.png" width="90%" height="90%" alt="16"></kbd> | <kbd><img src="img/17.png" width="90%" height="90%" alt="17"></kbd> | <kbd><img src="img/18.png" width="60%" height="90%" alt="18"></kbd> |

[DeepWiki moraisLuismNet/DeliverySystemMicroServicesAngular](https://deepwiki.com/moraisLuismNet/DeliverySystemMicroServicesAngular)
