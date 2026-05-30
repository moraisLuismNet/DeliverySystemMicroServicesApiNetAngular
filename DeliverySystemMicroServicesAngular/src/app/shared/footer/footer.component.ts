import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-footer",
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="bg-dark text-white pt-4 pb-3 mt-5">
      <div class="container text-center">
        <p class="mb-1">&copy; {{ currentYear }} DeliverySystem. All rights reserved.</p>
        <p class="small text-secondary mb-0">Food delivery management platform</p>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
