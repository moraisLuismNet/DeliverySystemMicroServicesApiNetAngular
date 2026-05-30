import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { Router, NavigationEnd, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { UserService } from "src/app/services/user.service";
import { CartService } from "src/app/services/cart.service";
import { filter } from "rxjs/operators";
import { ButtonModule } from "primeng/button";

@Component({
  selector: "app-navbar",
  imports: [CommonModule, RouterLink, FormsModule, ButtonModule],
  template: `
<nav class="navbar navbar-expand-lg navbar-light bg-white">
  <div class="container-fluid">
    <a class="navbar-brand fw-bold" routerLink="/">
      <img src="assets/img/DeliverySystem.png" alt="Logo" height="30" class="d-inline-block align-text-top me-2" />
      DeliverySystem
    </a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent"
      aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarSupportedContent">
      @if (isAdmin()) {
      <ul class="navbar-nav me-auto my-2 my-lg-0 navbar-nav-scroll" style="--bs-scroll-height: 100px">
        @if (currentRoute !== '/admin/categories') {<li class="nav-item"><a class="nav-link" routerLink="/admin/categories">CATEGORIES</a></li>}
        @if (currentRoute !== '/admin/restaurants') {<li class="nav-item"><a class="nav-link" routerLink="/admin/restaurants">RESTAURANTS</a></li>}
        @if (currentRoute !== '/admin/menu-items') {<li class="nav-item"><a class="nav-link" routerLink="/admin/menu-items">MENU ITEMS</a></li>}
        @if (currentRoute !== '/admin/carts') {<li class="nav-item"><a class="nav-link" routerLink="/admin/carts">CARTS</a></li>}
        @if (currentRoute !== '/admin/orders') {<li class="nav-item"><a class="nav-link" routerLink="/admin/orders">ORDERS</a></li>}
        @if (currentRoute !== '/admin/mails') {<li class="nav-item"><a class="nav-link" routerLink="/admin/mails">MAILS</a></li>}
        @if (currentRoute !== '/admin/messages') {<li class="nav-item"><a class="nav-link" routerLink="/admin/messages">MESSAGES</a></li>}
        @if (currentRoute !== '/admin/users') {<li class="nav-item"><a class="nav-link" routerLink="/admin/users">USERS</a></li>}
      </ul>
      }
      @if (emailUser && !isAdmin()) {
      <ul class="navbar-nav me-auto my-2 my-lg-0 navbar-nav-scroll" style="--bs-scroll-height: 100px">
        @if (currentRoute !== '/restaurants' && currentRoute !== '/') { <li class="nav-item"><a class="nav-link" routerLink="/restaurants">RESTAURANTS</a></li> }
        <li class="nav-item"><a class="nav-link" routerLink="/orders">MY ORDERS</a></li>
      </ul>
      }
      @if (!emailUser) {
      <ul class="navbar-nav me-auto my-2 my-lg-0 navbar-nav-scroll" style="--bs-scroll-height: 100px">
        @if (currentRoute !== '/restaurants' && currentRoute !== '/') { <li class="nav-item"><a class="nav-link" routerLink="/restaurants">RESTAURANTS</a></li> }
      </ul>
      }
      <ul class="navbar-nav ms-auto">
        @if (emailUser) {
        <li class="me-3 d-flex align-items-center text-muted">Welcome, <strong class="ms-1">{{ nameUser }}</strong></li>
        @if (isAdmin()) { <li class="me-3 d-flex align-items-center"><span class="badge bg-danger px-3">ADMIN</span></li> }
        <li><button class="btn btn-outline-danger btn-sm px-3" (click)="logout()">Log out</button></li>
        } @else {
        @if (currentRoute !== '/login') { <li class="nav-item"><button class="btn btn-outline-primary me-2 px-3" routerLink="/login">Login</button></li> }
        @if (currentRoute !== '/register') { <li class="nav-item"><button class="btn btn-outline-primary px-3" routerLink="/register">Register</button></li> }
        }
      </ul>
      @if (emailUser && !isAdmin()) {
      <div class="me-3 ms-4 d-flex align-items-center">
        @if (cartItemsCount > 0) {
        <i class="pi pi-shopping-cart" style="font-size: 1.5em; cursor: pointer;" routerLink="/cart"></i>
        } @else {
        <i class="pi pi-shopping-cart" style="font-size: 1.5em;"></i>
        }
        @if (cartItemsCount > 0) { <span class="badge bg-primary ms-1">{{ cartItemsCount }}</span> }
        @if (cartTotal > 0) { <span class="ms-2 fw-bold">{{cartTotal.toFixed(2)}}€</span> }
      </div>
      }
    </div>
  </div>
</nav>
  `
})
export class NavbarComponent implements OnInit {
  emailUser: string | null = null;
  nameUser: string | null = null;
  role: string | null = null;
  cartItemsCount: number = 0;
  cartTotal: number = 0;
  currentRoute: string = "";

  private readonly destroyRef = inject(DestroyRef);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);

  constructor() {
    this.currentRoute = this.router.url;
  }

  ngOnInit(): void {
    this.userService.email$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(email => { this.emailUser = email; });
    this.userService.name$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(name => { this.nameUser = name; });
    this.userService.role$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(role => { this.role = role; });
    this.cartService.itemCount$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(count => { this.cartItemsCount = count; });
    this.cartService.cart$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(c => { this.cartTotal = c?.totalPrice ?? 0; });
    this.router.events.pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed(this.destroyRef)).subscribe((event: any) => { this.currentRoute = event.url; });
  }

  isAdmin(): boolean { return this.role === "Admin"; }

  logout(): void {
    this.userService.logout();
  }
}
