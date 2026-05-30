import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { OrderService } from "src/app/services/order.service";
import { IOrder } from "src/app/interfaces/order.interface";
import { TableModule } from "primeng/table";
import { InputTextModule } from "primeng/inputtext";
import { ProgressSpinnerModule } from "primeng/progressspinner";

@Component({
  selector: "app-orders",
  imports: [CommonModule, FormsModule, TableModule, InputTextModule, ProgressSpinnerModule],
  template: `
<h2 class="mb-4">Orders</h2>
<div class="mb-3">
  <input type="text" class="form-control" [(ngModel)]="searchText" placeholder="Search by date" (input)="filterOrders()" />
</div>
@if (loading) {
  <div class="text-center my-5"><p-progressSpinner></p-progressSpinner></div>
} @else {
  <p-table [value]="filteredOrders" [paginator]="true" [rows]="5" [showCurrentPageReport]="true"
    currentPageReportTemplate="{first} to {last} of {totalRecords} orders"
    [rowsPerPageOptions]="[5, 10]" [tableStyle]="{'min-width': '50rem'}">
    <ng-template pTemplate="header">
      <tr>
        <th>Date</th>
        <th>Restaurant</th>
        <th>Total</th>
        <th></th>
      </tr>
    </ng-template>
    <ng-template pTemplate="body" let-order>
      <tr>
        <td>{{order.createdAt | date:'medium'}}</td>
        <td>{{order.restaurantName}}</td>
        <td>{{order.totalAmount.toFixed(2)}}€</td>
        <td>
          <button class="btn btn-sm" [ngClass]="{'btn-info': !isOrderExpanded(order.id), 'btn-secondary': isOrderExpanded(order.id)}"
            (click)="toggleOrderDetails(order.id)">
            <i class="pi" [ngClass]="{'pi-chevron-down': !isOrderExpanded(order.id), 'pi-chevron-up': isOrderExpanded(order.id)}"></i>
          </button>
        </td>
      </tr>
      @if (isOrderExpanded(order.id)) {
      <tr>
        <td colspan="4" class="p-0">
          <div class="p-3">
            <h6>Items:</h6>
            <table class="table table-sm table-bordered">
              <thead class="table-light">
                <tr>
                  <th>Item</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                @for (item of order.items; track item.id) {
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
  @if (filteredOrders.length === 0) {
  <div class="alert alert-info">No orders found</div>
  }
}
  `,
})
export class OrdersComponent implements OnInit {
  orders: IOrder[] = [];
  filteredOrders: IOrder[] = [];
  loading = true;
  searchText = "";
  expandedOrderId: number | null = null;
  private orderService = inject(OrderService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.orderService.getMyOrders().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: resp => {
        this.orders = resp.data.filter(o => o.status === 'Confirmed' || o.status === 'Paid');
        this.filteredOrders = [...this.orders];
        this.loading = false;
      },
      error: () => {
        this.orders = [];
        this.filteredOrders = [];
        this.loading = false;
      },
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
      new Date(o.createdAt).toLocaleDateString().toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  private refresh() {
    this.orderService.getMyOrders().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: resp => {
        this.orders = resp.data.filter(o => o.status === 'Confirmed' || o.status === 'Paid');
        this.filteredOrders = [...this.orders];
      },
    });
  }
}
