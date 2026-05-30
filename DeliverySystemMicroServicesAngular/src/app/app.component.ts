import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';

@Component({
    selector: 'app-root',
    imports: [CommonModule, RouterModule, NavbarComponent],
    template: `<app-navbar></app-navbar><router-outlet></router-outlet>`,
})
export class AppComponent {
  title = 'DeliverySystem';
}
