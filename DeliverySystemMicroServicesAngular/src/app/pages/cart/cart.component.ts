import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { CartService } from "src/app/services/cart.service";
import { ICart, ICartItem } from "src/app/interfaces/cart.interface";
import { ButtonModule } from "primeng/button";
import { TableModule } from "primeng/table";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";

@Component({
  selector: "app-cart",
  imports: [CommonModule, ButtonModule, TableModule, ToastModule, RouterLink],
  providers: [MessageService],
  template: `
<h2 class="mb-4 text-center">Cart Details</h2>
@if (!cart) {
  <p class="text-muted text-center">Your cart is empty.</p>
  <div class="text-center">
    <button class="btn btn-outline-primary" routerLink="/restaurants">Browse Restaurants</button>
  </div>
} @else if (cart.items.length > 0) {
  <p-table [value]="paginatedItems" [tableStyle]="{'min-width': '50rem'}">
    <ng-template pTemplate="header">
      <tr>
        <th></th>
        <th>Price</th>
        <th>Quantity</th>
        <th>Subtotal</th>
        <th></th>
      </tr>
    </ng-template>
    <ng-template pTemplate="body" let-item>
      <tr>
        <td>
          <div class="d-flex align-items-center gap-3">
            <img [src]="item.imageUrl || 'https://imgur.com/Zemqvh3.png'" alt="{{item.menuItemName}}" style="width: 60px; height: 40px; object-fit: cover; border-radius: 4px;" />
            <span>{{item.menuItemName}}</span>
          </div>
        </td>
        <td>{{(item.unitPrice || 0).toFixed(2)}}€</td>
        <td>{{item.quantity}}</td>
        <td>{{(item.subtotal || 0).toFixed(2)}}€</td>
        <td>
          <div class="d-flex gap-2">
            @if (item.stock > 0) {
            <button class="btn btn-outline-primary btn-sm" (click)="addOne(item)"><i class="pi pi-shopping-cart me-1"></i>Add to Cart</button>
            }
            <button class="btn btn-outline-danger btn-sm" (click)="removeOne(item)"><i class="pi pi-trash me-1"></i>Remove</button>
          </div>
        </td>
      </tr>
    </ng-template>
  </p-table>
@if (totalPages > 1) {
<div class="mt-3 d-flex justify-content-center">
  <nav class="d-flex align-items-center gap-2">
    <button (click)="prevPage()" [disabled]="currentPage === 1" class="btn btn-outline-secondary btn-sm">Previous</button>
    <div class="d-flex gap-1">
      @for (page of [].constructor(totalPages); track $index) {
      <button (click)="goToPage($index + 1)" [ngStyle]="{'font-weight': currentPage === $index + 1 ? 'bold' : 'normal'}" class="btn btn-outline-secondary btn-sm">{{ $index + 1 }}</button>
      }
    </div>
    <button (click)="nextPage()" [disabled]="currentPage === totalPages" class="btn btn-outline-secondary btn-sm">Next</button>
  </nav>
</div>
}
  <div class="text-center mt-4">
    <h4 class="fw-bold">Total: {{(cart.totalPrice || 0).toFixed(2)}}€</h4>
    <div class="d-flex justify-content-center gap-2 mt-3">
      <button class="btn btn-success" (click)="pay()"><i class="pi pi-credit-card me-1"></i>Pay</button>
      <button class="btn btn-danger" (click)="clear()"><i class="pi pi-trash me-1"></i>Clear Cart</button>
    </div>
  </div>
} @else {
  <p class="text-muted text-center">Your cart is empty.</p>
  <div class="text-center">
    <button class="btn btn-outline-primary" routerLink="/restaurants">Browse Restaurants</button>
  </div>
}
<p-toast></p-toast>
  `,
})
export class CartComponent implements OnInit {
  cart: ICart | null = null;
  currentPage = 1;
  pageSize = 10;

  get paginatedItems(): ICartItem[] {
    if (!this.cart) return [];
    const start = (this.currentPage - 1) * this.pageSize;
    return this.cart.items.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return this.cart ? Math.max(1, Math.ceil(this.cart.items.length / this.pageSize)) : 0;
  }
  private cartService = inject(CartService);
  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.cartService.cart$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(c => this.cart = c);
    this.cartService.getCart().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  addOne(item: ICartItem) {
    this.cartService.addItem({ menuItemId: item.menuItemId, quantity: 1 }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.messageService.add({ severity: "success", summary: "Added", detail: "Quantity increased" }),
      error: () => this.messageService.add({ severity: "error", summary: "Error", detail: "Failed to add item" }),
    });
  }

  removeOne(item: ICartItem) {
    const newQty = item.quantity - 1;
    if (newQty <= 0) {
      this.cartService.removeItem(item.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => this.messageService.add({ severity: "success", summary: "Removed", detail: "Item removed from cart" }),
        error: () => this.messageService.add({ severity: "error", summary: "Error" }),
      });
    } else {
      this.cartService.updateItem({ menuItemId: item.menuItemId, quantity: newQty }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => this.messageService.add({ severity: "success", summary: "Removed", detail: "Quantity decreased" }),
        error: () => this.messageService.add({ severity: "error", summary: "Error" }),
      });
    }
  }

  clear() {
    this.cartService.clearCart().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  prevPage() { if (this.currentPage > 1) this.currentPage--; }
  nextPage() { if (this.currentPage < this.totalPages) this.currentPage++; }
  goToPage(page: number) { this.currentPage = page; }

  pay() {
    this.cartService.checkout({ deliveryAddress: "", reference: "", origin: "Web" }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: resp => {
        if (resp.data?.url) {
          window.location.href = resp.data.url;
        }
      },
      error: () => this.messageService.add({ severity: "error", summary: "Error", detail: "Failed to create checkout session" }),
    });
  }
}
