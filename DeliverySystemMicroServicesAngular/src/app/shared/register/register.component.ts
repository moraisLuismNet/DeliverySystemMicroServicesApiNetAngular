import { Component, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { MessageService } from "primeng/api";
import { IRegister } from "src/app/interfaces/register.interface";
import { AppService } from "src/app/services/app.service";
import { InputTextModule } from "primeng/inputtext";
import { ButtonModule } from "primeng/button";
import { PasswordModule } from "primeng/password";
import { ToastModule } from "primeng/toast";

@Component({
  selector: "app-register",
  imports: [CommonModule, FormsModule, InputTextModule, ButtonModule, PasswordModule, ToastModule],
  template: `
<div class="text-center">
  <form #fRegister="ngForm" (ngSubmit)="onSubmit(fRegister)" class="form-signin">
    <h1 class="h3 mb-3 font-weight-normal">Register</h1>
    <div class="form-group">
      <input type="text" class="form-control" placeholder="Full Name" [(ngModel)]="usuario.name" name="name" required />
    </div>
    <div class="form-group mt-2">
      <input type="email" class="form-control" placeholder="Email" [(ngModel)]="usuario.email" name="email" required email />
    </div>
    <div class="form-group mt-2">
      <input type="text" class="form-control" placeholder="Phone Number" [(ngModel)]="usuario.phoneNumber" name="phoneNumber" required />
    </div>
    <div class="form-group mt-2">
      <input type="password" class="form-control" placeholder="Password" [(ngModel)]="usuario.password" name="password" required minlength="6" />
    </div>
    @if (registrationError) { <div class="alert alert-danger mt-2">{{ registrationError }}</div> }
    <button class="btn btn-outline-primary mt-3 px-3" type="submit" [disabled]="!fRegister.valid">Register</button>
    <div class="container my-2 px-2">
      <div class="d-flex align-items-center justify-content-center">
        <img src="assets/img/DeliverySystem.png" alt="Logo" width="40" height="40" class="me-2" />
        <h1 class="mb-0">DeliverySystem</h1>
      </div>
    </div>
  </form>
  <p-toast></p-toast>
</div>
  `,
  styles: [`
.form-signin { width: 100%; max-width: 330px; padding: 15px; margin: auto; }
.form-signin .form-control { position: relative; box-sizing: border-box; height: auto; padding: 10px; font-size: 16px; }
.form-signin .form-control:focus { z-index: 2; }
.form-signin input[type="email"] { margin-bottom: -1px; border-bottom-right-radius: 0; border-bottom-left-radius: 0; }
.form-signin input[type="password"] { margin-bottom: 10px; border-top-left-radius: 0; border-top-right-radius: 0; }
  `],
  providers: [MessageService],
})
export class RegisterComponent {
  usuario: IRegister = { email: "", password: "", name: "", phoneNumber: "" };
  registrationError: string | null = null;

  private appService = inject(AppService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);

  onSubmit(form: any) {
    if (form.valid) {
      this.appService.register(this.usuario).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.messageService.add({ severity: "success", summary: "Registration successful", detail: "User registered" });
          setTimeout(() => this.router.navigate(["/login"]), 1500);
        },
        error: () => {
          this.registrationError = "Registration failed. Please try again.";
          this.messageService.add({ severity: "error", summary: "Error", detail: this.registrationError });
        },
      });
    }
  }
}
