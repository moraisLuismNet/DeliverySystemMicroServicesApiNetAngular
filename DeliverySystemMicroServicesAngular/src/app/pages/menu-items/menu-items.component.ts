import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { MenuItemService } from "src/app/services/menu-item.service";
import { CartService } from "src/app/services/cart.service";
import { UserService } from "src/app/services/user.service";
import { AuthGuard } from "src/app/guards/auth-guard.service";
import { RestaurantService } from "src/app/services/restaurant.service";
import { IMenuItem } from "src/app/interfaces/menu-item.interface";
import { IRestaurant } from "src/app/interfaces/restaurant.interface";
import { ICart } from "src/app/interfaces/cart.interface";
import { CardModule } from "primeng/card";
import { FormsModule } from "@angular/forms";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";

@Component({
  selector: "app-menu-items",
  imports: [CommonModule, CardModule, FormsModule, ToastModule, RouterLink],
  providers: [MessageService],
  template: `
<div class="bg-white">
<div class="bg-dark text-white" style="padding-top: 2rem; padding-bottom: 1.5rem;">
  <div class="container text-center">
    <h1 class="display-4 fw-bold mb-3">{{ restaurant?.name || 'Menu Items' }}</h1>
    <p class="lead mx-auto" style="max-width: 600px;">{{ restaurant?.description || 'Explore our menu selection' }}</p>
  </div>
</div>
<div class="container-fluid mt-4 px-5">
<button class="btn btn-outline-secondary mb-3" routerLink="/restaurants">Back to Restaurants</button>
<div class="mb-4">
  <h2 class="fw-bold mb-3">Available Menus</h2>
  <div class="col-md-4 px-0">
    <input type="text" [(ngModel)]="searchText" (ngModelChange)="onSearchChange()" placeholder="Search by menu name..." class="form-control" />
  </div>
</div>
<div class="row">
  @for (item of paginatedItems; track item.id) {
  <div class="col-md-4 mb-4">
    <p-card header="{{item.name}}" subheader="{{item.category}} - {{item.price.toFixed(2)}}€">
      <img [src]="item.imageUrl || 'https://imgur.com/Zemqvh3.png'" alt="{{item.name}}" class="card-img-top mb-2" style="max-height: 150px; object-fit: cover;" />
      <p class="text-muted">{{item.description}}</p>
      @if (isLoggedIn && !isAdmin) {
      <div class="d-flex flex-column align-items-start gap-2">
        @if (availableStock(item.id) > 0) {
        <button class="btn btn-outline-primary" (click)="addToCart(item.id)"><i class="pi pi-shopping-cart me-1"></i>Add to Cart</button>
        } @else {
        <span class="text-danger small">Out of stock</span>
        }
        @if (cartItemId(item.id); as cid) {
        <button class="btn btn-outline-danger" (click)="removeFromCart(cid)"><i class="pi pi-trash me-1"></i>Remove</button>
        }
      </div>
      } @else if (!isLoggedIn) {
      <p class="text-muted small mb-0">Login or register to add items to cart</p>
      }
    </p-card>
  </div>
  }
</div>
@if (totalPages > 1) {
<div class="mt-4 mb-5 d-flex justify-content-center">
  <nav class="d-flex align-items-center gap-2">
    <button (click)="prevPage()" [disabled]="currentPage === 1" class="btn btn-outline-secondary">Previous</button>
    <div class="d-flex gap-1">
      @for (page of [].constructor(totalPages); track $index) {
      <button (click)="goToPage($index + 1)" [ngStyle]="{'font-weight': currentPage === $index + 1 ? 'bold' : 'normal'}" class="btn btn-outline-secondary">{{ $index + 1 }}</button>
      }
    </div>
    <button (click)="nextPage()" [disabled]="currentPage === totalPages" class="btn btn-outline-secondary">Next</button>
  </nav>
</div>
}
</div>
</div>
<p-toast></p-toast>
  `,
})
export class MenuItemsComponent implements OnInit {
  items: IMenuItem[] = [];
  quantities: { [key: number]: number } = {};
  isLoggedIn = false;
  isAdmin = false;
  restaurantId = 0;
  restaurant: IRestaurant | null = null;
  searchText = '';
  currentPage = 1;
  pageSize = 6;
  cart: ICart | null = null;

  get filteredItems(): IMenuItem[] {
    if (!this.searchText) return this.items;
    const term = this.searchText.toLowerCase();
    return this.items.filter(i => i.name.toLowerCase().includes(term));
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredItems.length / this.pageSize));
  }

  get paginatedItems(): IMenuItem[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredItems.slice(start, start + this.pageSize);
  }

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private menuItemService = inject(MenuItemService);
  private cartService = inject(CartService);
  private userService = inject(UserService);
  private authGuard = inject(AuthGuard);
  private messageService = inject(MessageService);
  private restaurantService = inject(RestaurantService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.isLoggedIn = this.authGuard.isLoggedIn();
    this.isAdmin = this.userService.isAdmin();
    this.restaurantId = Number(this.route.snapshot.paramMap.get("id"));
    this.restaurantService.getById(this.restaurantId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => this.restaurant = resp.data);
    this.loadMenuItems();
    this.cartService.cart$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(c => this.cart = c);
    if (this.isLoggedIn) this.cartService.getCart().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  private loadMenuItems() {
    this.menuItemService.getAvailableByRestaurant(this.restaurantId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
      this.items = resp.data;
      this.items.forEach(i => this.quantities[i.id] = 1);
    });
  }

  cartItemId(menuItemId: number): number | null {
    if (!this.cart) return null;
    const item = this.cart.items.find(i => i.menuItemId === menuItemId);
    return item ? item.id : null;
  }

  availableStock(menuItemId: number): number {
    const item = this.items.find(i => i.id === menuItemId);
    return item ? item.stock : 0;
  }

  removeFromCart(cartItemId: number) {
    const cartItem = this.cart?.items.find(i => i.id === cartItemId);
    if (!cartItem) return;
    const newQty = cartItem.quantity - 1;
    if (newQty <= 0) {
      this.cartService.removeItem(cartItemId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.loadMenuItems();
          this.messageService.add({ severity: "success", summary: "Removed", detail: "Item removed from cart" });
        },
        error: () => this.messageService.add({ severity: "error", summary: "Error", detail: "Failed to remove item" }),
      });
    } else {
      this.cartService.updateItem({ menuItemId: cartItem.menuItemId, quantity: newQty }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.loadMenuItems();
          this.messageService.add({ severity: "success", summary: "Removed", detail: "Quantity decreased" });
        },
        error: () => this.messageService.add({ severity: "error", summary: "Error", detail: "Failed to update item" }),
      });
    }
  }

  onSearchChange() {
    this.currentPage = 1;
  }

  prevPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  goToPage(page: number) {
    this.currentPage = page;
  }

  addToCart(itemId: number) {
    if (!this.isLoggedIn) {
      this.router.navigate(["/login"]);
      return;
    }
    const qty = this.quantities[itemId] || 1;
    this.cartService.addItem({ menuItemId: itemId, quantity: qty }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.loadMenuItems();
        (document.activeElement as HTMLElement)?.blur();
        this.messageService.add({ severity: "success", summary: "Added", detail: "Item added to cart" });
      },
      error: () => this.messageService.add({ severity: "error", summary: "Error", detail: "Failed to add item" }),
    });
  }
}
