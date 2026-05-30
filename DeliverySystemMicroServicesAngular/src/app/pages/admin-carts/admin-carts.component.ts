import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { CartService } from "src/app/services/cart.service";
import { ICart } from "src/app/interfaces/cart.interface";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";

@Component({
  selector: "app-admin-carts",
  imports: [CommonModule, FormsModule, TableModule, ButtonModule],
  template: `
<h2 class="mb-4">All Carts</h2>
<div class="mb-3 col-md-4 px-0">
  <input type="text" class="form-control" [(ngModel)]="searchText" placeholder="Search by user..." />
</div>
<p-table [value]="filteredCarts" dataKey="id" [tableStyle]="{'min-width':'50rem'}" [paginator]="true" [rows]="5" [rowsPerPageOptions]="[5,10,20]">
  <ng-template pTemplate="caption">
    <div class="d-flex align-items-center justify-content-between">
      <span class="fw-bold">Total carts: {{filteredCarts.length}}</span>
    </div>
  </ng-template>
  <ng-template pTemplate="header">
    <tr><th>User</th><th>Items</th><th>Total</th><th></th></tr>
  </ng-template>
  <ng-template pTemplate="body" let-cart let-expanded="expanded">
    <tr>
      <td>{{cart.userEmail}}</td>
      <td>{{cart.items.length}}</td>
      <td>{{(cart.totalPrice || 0).toFixed(2)}}€</td>
      <td>
        <button pButton label="Cart Details" icon="pi pi-chevron-down" class="p-button-sm"
          (click)="expanded ? false : null" [pRowToggler]="cart"></button>
      </td>
    </tr>
  </ng-template>
  <ng-template pTemplate="rowexpansion" let-cart>
    <tr>
      <td colspan="4">
        <p-table [value]="cart.items" [tableStyle]="{'min-width':'30rem'}">
          <ng-template pTemplate="header">
            <tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-item>
            <tr>
              <td>{{item.menuItemName}}</td>
              <td>{{item.quantity}}</td>
              <td>{{(item.unitPrice || 0).toFixed(2)}}€</td>
              <td>{{(item.subtotal || 0).toFixed(2)}}€</td>
            </tr>
          </ng-template>
        </p-table>
      </td>
    </tr>
  </ng-template>
</p-table>
  `,
})
export class AdminCartsComponent implements OnInit {
  carts: ICart[] = [];
  searchText = "";

  get filteredCarts(): ICart[] {
    if (!this.searchText) return this.carts;
    const term = this.searchText.toLowerCase();
    return this.carts.filter(c => c.userEmail.toLowerCase().includes(term));
  }

  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() { this.load(); }
  private load() {
    this.cartService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => this.carts = r.data.filter(c => c.items.length > 0));
  }
}
