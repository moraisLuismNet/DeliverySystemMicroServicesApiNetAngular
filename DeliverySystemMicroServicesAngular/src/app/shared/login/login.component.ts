import { Component, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule, NgForm } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { MessageService } from "primeng/api";
import { ILogin, ILoginResponse, IUserSession } from "src/app/interfaces/login.interface";
import { AppService } from "src/app/services/app.service";
import { AuthGuard } from "src/app/guards/auth-guard.service";
import { UserService } from "src/app/services/user.service";
import { CartService } from "src/app/services/cart.service";
import { jwtDecode } from "jwt-decode";
import { InputTextModule } from "primeng/inputtext";
import { ButtonModule } from "primeng/button";
import { PasswordModule } from "primeng/password";
import { ToastModule } from "primeng/toast";
import { IApiResponse } from "src/app/interfaces/api-response.interface";

@Component({
  selector: "app-login",
  imports: [CommonModule, FormsModule, RouterLink, InputTextModule, ButtonModule, PasswordModule, ToastModule],
  template: `
<div class="text-center">
  <form #fLogin="ngForm" (ngSubmit)="login()" class="form-signin">
    <h1 class="h3 mb-3 font-weight-normal">Login</h1>
    <div class="form-group">
      <label for="email" class="sr-only">Email</label>
      <input type="email" class="form-control" placeholder="Email" [(ngModel)]="infoLogin.email" name="email" id="email"
        #email="ngModel" required email
        [ngClass]="{ 'is-invalid': email.invalid && (email.dirty || email.touched) }" />
      @if (email.invalid && (email.dirty || email.touched)) {
      <div class="invalid-feedback">
        @if (email.errors?.['required']) { <div>Email is required</div> }
        @if (email.errors?.['email']) { <div>Please enter a valid email address</div> }
      </div>
      }
    </div>
    <div class="form-group mt-3">
      <label for="password" class="sr-only">Password</label>
      <input type="password" class="form-control" placeholder="Password" [(ngModel)]="infoLogin.password" name="password"
        id="password" #password="ngModel" required minlength="6"
        [ngClass]="{ 'is-invalid': password.invalid && (password.dirty || password.touched) }" />
      @if (password.invalid && (password.dirty || password.touched)) {
      <div class="invalid-feedback">
        @if (password.errors?.['required']) { <div>Password is required</div> }
        @if (password.errors?.['minlength']) { <div>The password must have at least 6 characters</div> }
      </div>
      }
    </div>
    <button type="submit" class="btn btn-outline-primary mt-3 px-3" [disabled]="!fLogin.form.valid">Login</button>
    <div class="container my-2 px-2">
      <div class="d-flex align-items-center justify-content-center">
        <img src="assets/img/DeliverySystem.png" alt="Logo" width="40" height="40" class="me-2" />
        <h1 class="mb-0">DeliverySystem</h1>
      </div>
    </div>
  </form>
  <div class="mt-3">
    <p>Don't have an account? <a [routerLink]="['/register']" class="link-grey">Register here</a></p>
  </div>
  <p-toast></p-toast>
</div>
  `,
  styles: [`
.form-signin { width: 100%; max-width: 330px; padding: 15px; margin: auto; }
.form-signin .form-control { position: relative; box-sizing: border-box; height: auto; padding: 10px; font-size: 16px; }
.form-signin .form-control:focus { z-index: 2; }
.form-signin input[type="email"] { margin-bottom: -1px; border-bottom-right-radius: 0; border-bottom-left-radius: 0; }
.form-signin input[type="password"] { margin-bottom: 10px; border-top-left-radius: 0; border-top-right-radius: 0; }
.btn-outline-primary:hover { background-color: #0d6efd !important; color: white !important; }
.link-grey { color: #64748b; }
.form-control:focus { border-color: #64748b; box-shadow: 0 0 5px #64748b; outline: none; }
  `],
  providers: [MessageService],
})
export class LoginComponent {
  infoLogin: ILogin = { email: "", password: "" };

  private router = inject(Router);
  private appService = inject(AppService);
  private messageService = inject(MessageService);
  private authGuard = inject(AuthGuard);
  private userService = inject(UserService);
  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);

  login() {
    this.appService.login(this.infoLogin).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response: IApiResponse<ILoginResponse>) => {
        const data = response.data;
        const userSession: IUserSession = { email: data.user.email, token: data.token, role: data.user.role, name: data.user.name };
        sessionStorage.setItem("user", JSON.stringify(userSession));
        this.userService.setEmail(data.user.email);
        this.userService.setRole(data.user.role);
        this.userService.setName(data.user.name);
        this.cartService.refreshCart();
        this.userService.redirectBasedOnRole();
      },
      error: () => {
        this.messageService.add({ severity: "error", summary: "Error", detail: "Wrong credentials" });
      },
    });
  }
}
