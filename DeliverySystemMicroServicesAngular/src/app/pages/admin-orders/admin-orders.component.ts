import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { OrderService } from "src/app/services/order.service";
import { IOrder } from "src/app/interfaces/order.interface";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { InputTextModule } from "primeng/inputtext";

@Component({
  selector: "app-admin-orders",
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, InputTextModule],
  template: `
<h2 class="mb-4">Manage Orders</h2>
<div class="mb-3">
  <input type="text" class="form-control" [(ngModel)]="searchText" placeholder="Search by user or date" (input)="filterOrders()" />
</div>
<p-table [value]="filteredOrders" [tableStyle]="{'min-width':'60rem'}" [paginator]="true" [rows]="5" [rowsPerPageOptions]="[5,10]">
  <ng-template pTemplate="header">
    <tr><th>Order</th><th>User</th><th>Restaurant</th><th>Total</th><th>Date</th><th></th></tr>
  </ng-template>
  <ng-template pTemplate="body" let-o>
    <tr>
      <td>#{{o.id}}</td><td>{{o.userName}}</td><td>{{o.restaurantName}}</td>
      <td>{{o.totalAmount.toFixed(2)}}€</td><td>{{o.createdAt | date:'short'}}</td>
      <td>
        <button pButton [label]="isOrderExpanded(o.id) ? '' : 'Order Details'" [icon]="isOrderExpanded(o.id) ? 'pi pi-chevron-up' : 'pi pi-chevron-down'" class="p-button-sm"
          (click)="toggleOrderDetails(o.id)"></button>
      </td>
    </tr>
    @if (isOrderExpanded(o.id)) {
    <tr>
      <td colspan="6" class="p-0">
        <div class="p-3">
          <h6>Items:</h6>
          <table class="table table-sm table-bordered">
            <thead class="table-light">
              <tr><th>Item</th><th>Unit Price</th><th>Qty</th><th>Subtotal</th></tr>
            </thead>
            <tbody>
              @for (item of o.items; track item.id) {
              <tr>
                <td>{{item.menuItemName}}</td>
                <td>{{item.unitPrice.toFixed(2)}}€</td>
                <td>{{item.quantity}}</td>
                <td>{{item.subtotal.toFixed(2)}}€</td>
              </tr>
              }
            </tbody>
          </table>
        </div>
      </td>
    </tr>
    }
  </ng-template>
</p-table>
  `,
})
export class AdminOrdersComponent implements OnInit {
  orders: IOrder[] = [];
  filteredOrders: IOrder[] = [];
  searchText = "";
  expandedOrderId: number | null = null;

  private orderService = inject(OrderService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() { this.load(); }
  private load() {
    this.orderService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => {
      this.orders = r.data.filter(o => o.status === 'Confirmed' || o.status === 'Paid');
      this.filteredOrders = [...this.orders];
    });
  }

  toggleOrderDetails(orderId: number) {
    this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
  }

  isOrderExpanded(orderId: number): boolean {
    return this.expandedOrderId === orderId;
  }

  filterOrders() {
    if (!this.searchText) {
      this.filteredOrders = [...this.orders];
      return;
    }
    this.filteredOrders = this.orders.filter(o =>
      o.userName.toLowerCase().includes(this.searchText.toLowerCase()) ||
      new Date(o.createdAt).toLocaleDateString().toLowerCase().includes(this.searchText.toLowerCase())
    );
  }
}
