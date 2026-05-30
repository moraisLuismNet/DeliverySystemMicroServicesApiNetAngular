import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FooterComponent } from "src/app/shared/footer/footer.component";

@Component({
  selector: "app-home",
  imports: [CommonModule, RouterModule, FooterComponent],
  template: `
<div class="main-content">
  <div class="fade-in mt-4">
    <router-outlet></router-outlet>
  </div>
  <app-footer></app-footer>
</div>
  `,
  styles: [
    `
      .main-content {
        min-height: calc(100vh - 120px);
        padding: 20px;
      }
      @media (max-width: 768px) {
        .main-content {
          padding: 10px;
        }
      }
      .fade-in {
        animation: fadeIn 0.5s ease-in;
      }
      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class HomeComponent {}
