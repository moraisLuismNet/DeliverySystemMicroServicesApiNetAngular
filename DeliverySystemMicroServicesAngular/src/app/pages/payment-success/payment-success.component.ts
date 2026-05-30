import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterLink, Router } from "@angular/router";
import { OrderService } from "src/app/services/order.service";
import { CartService } from "src/app/services/cart.service";

@Component({
  selector: "app-payment-success",
  imports: [CommonModule, RouterLink],
  template: `
<div class="text-center mt-5">
  <i class="pi pi-check-circle text-success" style="font-size: 4rem;"></i>
  <h2 class="mt-3">Payment Successful!</h2>
  <p>Your order has been confirmed.</p>
  <a routerLink="/orders" class="btn btn-primary">View Orders</a>
</div>
  `,
})
export class PaymentSuccessComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);
  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    const sessionId = this.route.snapshot.queryParamMap.get("session_id");
    if (sessionId) {
      this.orderService.confirmPayment(sessionId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.cartService.clearCartSilent().subscribe({
            next: () => this.cartService.refreshCart(),
            error: () => this.cartService.refreshCart(),
          });
        },
        error: () => console.error("Failed to confirm payment"),
      });
    }
  }
}

@Component({
  selector: "app-payment-cancel",
  imports: [CommonModule, RouterLink],
  template: `
<div class="text-center mt-5">
  <i class="pi pi-times-circle text-danger" style="font-size: 4rem;"></i>
  <h2 class="mt-3">Payment Cancelled</h2>
  @if (restoring) {
    <p>Restoring your cart...</p>
    <a class="btn btn-primary disabled">Please wait...</a>
  } @else if (errorMsg) {
    <p class="text-danger">{{ errorMsg }}</p>
    <a routerLink="/cart" class="btn btn-primary">Back to Cart</a>
  } @else {
    <p>Cart restored! Redirecting...</p>
  }
</div>
  `,
})
export class PaymentCancelComponent implements OnInit {
  restoring = true;
  errorMsg = "";
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private orderService = inject(OrderService);
  private cartService = inject(CartService);

  ngOnInit() {
    const orderId = this.route.snapshot.queryParamMap.get("order_id");
    if (orderId) {
      this.orderService.cancelOrder(Number(orderId)).subscribe({
        next: () => this.cartService.restoreCart().subscribe({
          next: () => {
            this.restoring = false;
            this.cartService.refreshCart();
            setTimeout(() => this.router.navigate(["/cart"]), 500);
          },
          error: (err) => {
            this.restoring = false;
            this.errorMsg = "Failed to restore cart: " + (err.error?.message || err.message || "Unknown error");
            this.cartService.refreshCart();
          },
        }),
        error: (err) => {
          this.restoring = false;
          this.errorMsg = "Failed to cancel order: " + (err.error?.message || err.message || "Unknown error");
        },
      });
    } else {
      this.restoring = false;
      this.errorMsg = "No order_id parameter found";
    }
  }
}
