import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { RestaurantService } from "src/app/services/restaurant.service";
import { MenuItemService } from "src/app/services/menu-item.service";
import { IRestaurant } from "src/app/interfaces/restaurant.interface";
import { CardModule } from "primeng/card";
import { ButtonModule } from "primeng/button";
import { forkJoin, switchMap, map } from "rxjs";
import { of } from "rxjs";

@Component({
  selector: "app-restaurants",
  imports: [CommonModule, CardModule, ButtonModule, FormsModule],
  template: `
<div class="bg-white">
<div class="bg-dark text-white" style="padding-top: 2rem; padding-bottom: 1.5rem;">
  <div class="container text-center">
    <h1 class="display-4 fw-bold mb-3">
      Find your favorite restaurants
    </h1>
    <p class="lead mx-auto" style="max-width: 600px;">
      Explore our selection of restaurants and discover our exclusive selection of menus
    </p>
  </div>
</div>
<div class="container-fluid mt-4 px-5">
  <div class="row">
    <div class="col-12">
      <div class="mb-4">
        <h2 class="fw-bold mb-3">Available Restaurants</h2>
        <div class="col-md-4 px-0">
          <input type="text" [(ngModel)]="searchText" (ngModelChange)="onSearchChange()" placeholder="Search by restaurant name..." class="form-control" />
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    @for (r of paginatedRestaurants; track r.id) {
    <div class="col-md-4 mb-4">
      <p-card header="{{r.name}}" subheader="{{r.address}}">
        <img [src]="r.imageUrl || 'https://imgur.com/Zemqvh3.png'" alt="{{r.name}}" class="card-img-top mb-2" style="max-height: 150px; object-fit: cover;" />
        <p class="text-muted">{{r.description}}</p>
        <p><small>Phone: {{r.phone}}</small></p>
        @if (hasMenuItems(r.id)) {
          <button pButton label="View Menu" class="p-button-outlined" (click)="viewMenu(r.id)"></button>
        }
      </p-card>
    </div>
    }
  </div>
  @if (totalPages > 1) {
  <div class="mt-4 mb-5 d-flex justify-content-center">
    <nav class="d-flex align-items-center gap-2">
      <button (click)="prevPage()" [disabled]="currentPage === 1" class="btn btn-outline-secondary">Previous</button>
      <div class="d-flex gap-1">
        @for (page of [].constructor(totalPages); track $index) {
        <button (click)="goToPage($index + 1)" [ngStyle]="{'font-weight': currentPage === $index + 1 ? 'bold' : 'normal'}" class="btn btn-outline-secondary">{{ $index + 1 }}</button>
        }
      </div>
      <button (click)="nextPage()" [disabled]="currentPage === totalPages" class="btn btn-outline-secondary">Next</button>
    </nav>
  </div>
  }
</div>
</div>
  `,
})
export class RestaurantsComponent implements OnInit {
   restaurants: IRestaurant[] = [];
   searchText = '';
   currentPage = 1;
   pageSize = 6;
   private menuItemsByRestaurant: Map<number, boolean> = new Map();

   get filteredRestaurants(): IRestaurant[] {
     if (!this.searchText) return this.restaurants;
     const term = this.searchText.toLowerCase();
     return this.restaurants.filter(r => r.name.toLowerCase().includes(term));
   }

   get totalPages(): number {
     return Math.max(1, Math.ceil(this.filteredRestaurants.length / this.pageSize));
   }

   get paginatedRestaurants(): IRestaurant[] {
     const start = (this.currentPage - 1) * this.pageSize;
     return this.filteredRestaurants.slice(start, start + this.pageSize);
   }

   private restaurantService = inject(RestaurantService);
   private menuItemService = inject(MenuItemService);
   private router = inject(Router);
   private destroyRef = inject(DestroyRef);

   ngOnInit() {
     this.restaurantService.getActive().pipe(
       takeUntilDestroyed(this.destroyRef),
       switchMap(restaurantResponse => {
         this.restaurants = restaurantResponse.data;
         // Fetch menu items for each restaurant to determine if they have menus
         const menuRequests = this.restaurants.map(restaurant =>
           this.menuItemService.getByRestaurant(restaurant.id).pipe(
             map(menuResponse => {
               const hasMenu = menuResponse.data && menuResponse.data.length > 0;
               this.menuItemsByRestaurant.set(restaurant.id, hasMenu);
               return hasMenu;
             })
           )
         );
         return forkJoin(menuRequests);
       })
     ).subscribe();
   }

   onSearchChange() {
     this.currentPage = 1;
   }

   prevPage() {
     if (this.currentPage > 1) this.currentPage--;
   }

   nextPage() {
     if (this.currentPage < this.totalPages) this.currentPage++;
   }

   goToPage(page: number) {
     this.currentPage = page;
   }

   viewMenu(id: number) {
     this.router.navigate(["/restaurants", id, "menu"]);
   }

   hasMenuItems(restaurantId: number): boolean {
     return this.menuItemsByRestaurant.get(restaurantId) || false;
   }
 }
