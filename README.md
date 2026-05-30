# DeliverySystemMicroServicesApiNetAngular

A full-stack food delivery management system with **Angular 20** frontend, **.NET 8** backend (microservices architecture), featuring restaurant browsing, shopping cart, Stripe payments, WhatsApp notifications (via OpenWA), and email notifications (via Brevo).

---

## Architecture

```
┌─────────────────────┐     ┌───────────────────────────┐     ┌─────────────────┐
│  Angular 20 (nginx) │────>│  .NET 8 Web API (Main)    │────>│  SQL Server     │
│  Port 4200          │     │  Port 5265                │     │  Port 1433      │
│                     │     │                           │     └─────────────────┘
│  PrimeNG + Bootstrap│     │  Restaurants  5001        │     ┌─────────────────┐
│  16 Pages           │     │  Cart          5002       │────>│  OpenWA         │
└─────────────────────┘     │  Orders        5003       │     │  Port 2785      │
                            │  Payment       5004       │     │  WhatsApp       │
                            │  Users         5005       │     └─────────────────┘
                            │  Notification  5006       │
                            │  Clean Architecture       │
                            │  48+ Endpoints            │
                            └───────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Angular 20, TypeScript, PrimeNG 17, Bootstrap 5.3, RxJS |
| **Backend** | .NET 8 ASP.NET Core Web API, C# |
| **Architecture** | Microservices + Clean Architecture (Domain, Application, Infrastructure, Api) |
| **ORM** | EF Core 8 (SQL Server default) |
| **Auth** | JWT Bearer (HS256) |
| **Payments** | Stripe Checkout Sessions |
| **WhatsApp** | OpenWA (self-hosted NestJS gateway via whatsapp-web.js) |
| **Email** | Brevo (Sendinblue) API |
| **Logging** | Serilog (Console + Rolling File) |
| **Rate Limiting** | In-memory (100 req/min per IP) |
| **Database** | SQL Server 2022 (Docker) |
| **Testing** | xUnit + Moq + FluentAssertions |
| **Containerization** | Docker Compose |

---

## Quick Start

### Prerequisites

- **Docker Desktop** (with Compose v2)
- **Node.js 20+** (for local development)
- **.NET 8 SDK** (for local development)
- **Git** (OpenWA repository is cloned automatically)

### One-Command Start

```bash
./start.sh
```

This will:
1. Start **OpenWA** (WhatsApp gateway) — cloned from GitHub if not present
2. Build and start **SQL Server** + **.NET API** + **Angular**
3. Wait for the API to be ready
4. Open the browser at `http://localhost:4200`

### Or using npm scripts (root level)

```bash
npm start       # docker compose up -d + opens browser
npm stop        # docker compose down
npm run logs    # docker compose logs -f
npm run rebuild # docker compose build + up -d
```

### Or manually

```bash
# Start all services
docker compose up -d --build

# Start OpenWA separately (required for WhatsApp)
cd OpenWA && docker compose up -d
```

---

## Default Credentials

| Email | Password | Role |
|---|---|---|
| `luis@mail.com` | `123456` | Admin |

---

## Services

| Service | URL |
|---|---|
| Angular Frontend | http://localhost:4200 |
| .NET API (Main) | http://localhost:5265 |
| Swagger UI | http://localhost:5265/swagger |
| Restaurants Microservice | http://localhost:5001/swagger |
| Cart Microservice | http://localhost:5002/swagger |
| Orders Microservice | http://localhost:5003/swagger |
| Payment Microservice | http://localhost:5004/swagger |
| Users Management Microservice | http://localhost:5005/swagger |
| Notification Microservice | http://localhost:5006/swagger |
| SQL Server | `localhost:1433` |
| OpenWA API | http://localhost:2785 |
| OpenWA Dashboard | http://localhost:2886 |

---

## Frontend Pages

### Public
| Route | Description |
|---|---|
| `/login` | Login with email/password |
| `/register` | Create new customer account |
| `/` | Home — restaurant listing |
| `/restaurants` | Browse all restaurants (search, pagination) |
| `/restaurants/:id/menu` | Menu items for a restaurant (add to cart) |

### Customer (requires login)
| Route | Description |
|---|---|
| `/cart` | Shopping cart (PrimeNG table, Stripe checkout) |
| `/orders` | My orders (confirmed, expandable details) |

### Admin (requires Admin role)
| Route | Description |
|---|---|
| `/admin/restaurants` | CRUD restaurants |
| `/admin/menu-items` | CRUD menu items |
| `/admin/categories` | CRUD categories |
| `/admin/orders` | View all orders |
| `/admin/carts` | View all user carts |
| `/admin/users` | CRUD users (role, active/inactive) |
| `/admin/messages` | WhatsApp linking + message queue viewer |
| `/admin/mails` | Email queue viewer |

---

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/change-password` | JWT | Change password |
| GET | `/api/auth/session/qr` | Admin | Get OpenWA QR code |
| GET | `/api/auth/session/status` | Admin | Get session status |
| POST | `/api/auth/session/reset` | Admin | Reset session |

### Restaurants (`/api/restaurants`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/restaurants` | Public | List all |
| GET | `/api/restaurants/active` | Public | List active |
| GET | `/api/restaurants/{id}` | Public | Get by ID |
| POST | `/api/restaurants` | Admin | Create |
| PUT | `/api/restaurants/{id}` | Admin | Update |
| DELETE | `/api/restaurants/{id}` | Admin | Deactivate |

### Menu Items (`/api/menuitems`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/menuitems/restaurant/{id}` | Public | By restaurant |
| GET | `/api/menuitems/restaurant/{id}/available` | Public | Available items |
| GET | `/api/menuitems/{id}` | Public | Get by ID |
| POST | `/api/menuitems` | Admin | Create |
| PUT | `/api/menuitems/{id}` | Admin | Update |
| DELETE | `/api/menuitems/{id}` | Admin | Deactivate |

### Cart (`/api/cart`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/cart` | JWT | My cart |
| GET | `/api/cart/admin` | Admin | All carts |
| POST | `/api/cart/items` | JWT | Add item |
| PUT | `/api/cart/items` | JWT | Update quantity |
| DELETE | `/api/cart/items/{id}` | JWT | Remove item |
| DELETE | `/api/cart` | JWT | Clear cart |
| POST | `/api/cart/checkout` | JWT | Checkout |

### Orders (`/api/orders`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/orders/my` | Customer | My orders |
| GET | `/api/orders` | Admin | All orders |
| GET | `/api/orders/{id}` | JWT | Get by ID |
| POST | `/api/orders` | Customer | Create |
| POST | `/api/orders/{id}/confirm` | Customer | Confirm |
| PUT | `/api/orders/{id}/status` | Admin | Update status |
| POST | `/api/orders/{id}/pay` | Customer | Stripe checkout URL |

### Categories (`/api/categories`)

Full CRUD, public GET endpoints, Admin for write operations.

### Users (`/api/users`)

Full CRUD, Admin only.

### Messages (`/api/messages`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/messages` | Admin | All messages |
| GET | `/api/messages/whatsapp` | Admin | WhatsApp messages |
| GET | `/api/messages/emails` | Admin | Email messages |
| POST | `/api/messages` | Admin | Schedule notification |

---

## Project Structure

```
DeliverySystemMicroServicesApiNetAngular/
├── package.json                            # Root orchestration scripts
├── docker-compose.yml                      # Main Docker Compose
├── start.sh                                # One-click startup
│
├── DeliverySystemMicroServicesAngular/     # Angular 20 frontend
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── app/
│       │   ├── pages/                      # 16 page components
│       │   ├── shared/                     # Login, Register, Navbar, Footer
│       │   ├── services/                   # 9 services
│       │   ├── guards/                     # Auth guard
│       │   ├── interceptors/               # Auth interceptor
│       │   └── interfaces/                 # TypeScript models
│       └── environments/                   # API URL config
│
├── DeliverySystemMicroServicesApiNet/      # .NET 8 microservices
│   ├── DeliverySystemMicroServicesApiNet.sln
│   ├── Dockerfile                          # Legacy (unused, kept as reference)
│   ├── Dockerfile.microservices            # Shared multi-stage Dockerfile for all services
│   ├── NuGet.config
│   │
│   ├── RestaurantsMicroServiceApiNet/      # Port 5001
│   │   └── RestaurantsMicroServiceApiNet.Api/
│   ├── CartMicroServiceApiNet/             # Port 5002
│   │   └── CartMicroServiceApiNet.Api/
│   ├── OrdersMicroServiceApiNet/           # Port 5003
│   │   └── OrdersMicroServiceApiNet.Api/
│   ├── PaymentMicroServiceApiNet/          # Port 5004
│   │   └── PaymentMicroServiceApiNet.Api/
│   ├── UsersManagementMicroServiceApiNet/  # Port 5005
│   │   └── UsersManagementMicroServiceApiNet.Api/
│   ├── NotificationMicroServiceApiNet/     # Port 5006
│   │   └── NotificationMicroServiceApiNet.Api/
│
└── OpenWA/                                 # WhatsApp gateway (separate project)
    ├── docker-compose.yml
    ├── docker-compose.dev.yml
    ├── .env
    └── src/                                # NestJS application
```

---

## External Integrations

### Stripe (Payments)
- Checkout Sessions for payment processing
- Webhook verification for payment confirmation
- Configurable success/cancel URLs

### OpenWA (WhatsApp)
- Self-hosted WhatsApp Gateway (NestJS + whatsapp-web.js)
- QR code authentication via admin panel
- Session persistence (reconnect without re-scanning)
- Automatic reconnection with exponential backoff

### Brevo / Sendinblue (Email)
- Transactional email via SMTP API (`/v3/smtp/email`)
- Configured sender: `luism.desarrollo@gmail.com`

---

## Background Jobs

| Job | Interval | Description |
|---|---|---|
| `EmailBackgroundService` | 30s | Processes pending email queue |
| `NotificationBackgroundService` | 15s | Processes pending WhatsApp notifications |

Both run as .NET `BackgroundService` hosted services, processing items from the `NotificationQueue` and `EmailQueue` tables.

---

## Database

### Default

- **SQL Server 2022** (Docker image)
- Database auto-migrates on startup via `MigrateAsync()`
- Seed data creates admin user, restaurants, and menu items

### Supported Providers

Switchable via `appsettings.json` → `DatabaseSettings:Provider`:

- SQL Server (`UseSqlServer`)
- MySQL (`UseMySql` via Pomelo)
- PostgreSQL (`UseNpgsql` via Npgsql)
- SQLite (`UseSqlite`)
- MongoDB (via MongoDB.Driver)

---

## Security

- **JWT** authentication with configurable expiry (default 1 hour)
- **BCrypt** password hashing
- **Role-based authorization** (Admin / Customer)
- **Rate limiting** (100 requests per minute per IP)
- **CORS** — permissive (AllowAnyOrigin) for development
- **Audit logging** — automatic tracking of entity changes via EF Core interceptor

---

## Local Development

### Backend (Main API)

```bash
cd DeliverySystemMicroServicesApiNet
dotnet run --project DeliverySystemMicroServicesApiNet.Api --urls "http://localhost:5265"
```

Swagger at `http://localhost:5265/swagger`

### Backend (Microservices)

```bash
cd DeliverySystemMicroServicesApiNet
dotnet run --project RestaurantsMicroServiceApiNet/RestaurantsMicroServiceApiNet.Api --urls "http://localhost:5001"
# Repeat for Cart (5002), Orders (5003), Payment (5004), Users (5005), Notification (5006)
```

### Frontend

```bash
cd DeliverySystemMicroServicesAngular
npm install --legacy-peer-deps
ng serve -o
```

The dev server proxies `/api/*` requests to `http://localhost:5265`.

---



---

## Environment Variables (Docker)

| Variable | Description |
|---|---|
| `OpenWA__BaseUrl` | OpenWA service URL (uses `host.docker.internal`) |
| `OpenWA__ApiKey` | OpenWA API key |
| `ConnectionStrings__SqlServer` | SQL Server connection string |
| `ASPNETCORE_ENVIRONMENT` | Environment (`Development` in Docker) |
| `ASPNETCORE_URLS` | Bind URL (`http://+:80`) |

---

## Screenshots

### Backend (Swagger)

<kbd><img src="DeliverySystemMicroServicesApiNet/img/CartMicroServiceApiNet.png" width="90%" height="90%" alt="CartMicroServiceApiNet"></kbd>
<kbd><img src="DeliverySystemMicroServicesApiNet/img/NotificationMicroServiceApiNet.png" width="90%" height="90%" alt="NotificationMicroServiceApiNet"></kbd>
<kbd><img src="DeliverySystemMicroServicesApiNet/img/OrdersMicroServiceApiNet.png" width="90%" height="90%" alt="OrdersMicroServiceApiNet"></kbd>
<kbd><img src="DeliverySystemMicroServicesApiNet/img/PaymentMicroServiceApiNet.png" width="90%" height="90%" alt="PaymentMicroServiceApiNet"></kbd>
<kbd><img src="DeliverySystemMicroServicesApiNet/img/RestaurantsMicroServiceApiNet.png" width="90%" height="90%" alt="RestaurantsMicroServiceApiNet"></kbd>
<kbd><img src="DeliverySystemMicroServicesApiNet/img/UsersManagementMicroServiceApiNet.png" width="90%" height="90%" alt="UsersManagementMicroServiceApiNet"></kbd>


### Frontend

<kbd><img src="DeliverySystemMicroServicesAngular/img/01.png" width="30%" alt="DeliverySystemMicroServicesAngular_01"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/02.png" width="30%" alt="DeliverySystemMicroServicesAngular_02"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/03.png" width="30%" alt="DeliverySystemMicroServicesAngular_03"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/04.png" width="30%" alt="DeliverySystemMicroServicesAngular_04"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/05.png" width="30%" alt="DeliverySystemMicroServicesAngular_05"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/06.png" width="30%" alt="DeliverySystemMicroServicesAngular_06"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/07.png" width="30%" alt="DeliverySystemMicroServicesAngular_07"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/08.png" width="30%" alt="DeliverySystemMicroServicesAngular_08"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/09.png" width="30%" alt="DeliverySystemMicroServicesAngular_09"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/10.png" width="30%" alt="DeliverySystemMicroServicesAngular_10"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/11.png" width="30%" alt="DeliverySystemMicroServicesAngular_11"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/12.png" width="30%" alt="DeliverySystemMicroServicesAngular_12"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/13.png" width="30%" alt="DeliverySystemMicroServicesAngular_13"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/14.png" width="30%" alt="DeliverySystemMicroServicesAngular_14"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/15.png" width="30%" alt="DeliverySystemMicroServicesAngular_15"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/16.png" width="30%" alt="DeliverySystemMicroServicesAngular_16"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/17.png" width="30%" alt="DeliverySystemMicroServicesAngular_17"></kbd>
<kbd><img src="DeliverySystemMicroServicesAngular/img/18.png" width="30%" alt="DeliverySystemMicroServicesAngular_18"></kbd>

---

## Links

- [Frontend Documentation](DeliverySystemMicroServicesAngular/README.md)
- [Backend Documentation](DeliverySystemMicroServicesApiNet/README.md)
- [OpenWA Gateway](https://github.com/rmyndharis/OpenWA)
- [DeepWiki Project Page](https://deepwiki.com/moraisLuismNet/DeliverySystemMicroServicesApiNetAngular)


---

Developed by [moraisLuismNet](https://github.com/moraisLuismNet)
