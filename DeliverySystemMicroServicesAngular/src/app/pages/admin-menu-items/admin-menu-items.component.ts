import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { forkJoin } from "rxjs";
import { MenuItemService } from "src/app/services/menu-item.service";
import { RestaurantService } from "src/app/services/restaurant.service";
import { CategoryService } from "src/app/services/category.service";
import { IMenuItem, ICreateMenuItem, IUpdateMenuItem } from "src/app/interfaces/menu-item.interface";
import { IRestaurant } from "src/app/interfaces/restaurant.interface";
import { ICategory } from "src/app/interfaces/category.interface";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { InputTextModule } from "primeng/inputtext";
import { InputTextareaModule } from "primeng/inputtextarea";
import { InputNumberModule } from "primeng/inputnumber";
import { DropdownModule } from "primeng/dropdown";
import { CheckboxModule } from "primeng/checkbox";
import { ToastModule } from "primeng/toast";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { ConfirmationService, MessageService } from "primeng/api";

@Component({
  selector: "app-admin-menu-items",
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputTextareaModule, InputNumberModule, DropdownModule, CheckboxModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  template: `
<h2 class="mb-4">Manage Menu Items</h2>
<button pButton label="New Item" class="mb-3" (click)="showDialog()"></button>
<div class="mb-3 col-md-4 px-0">
  <input type="text" pInputText [(ngModel)]="searchText" (ngModelChange)="onSearchChange()" placeholder="Search by name..." class="form-control" />
</div>
<p-table [value]="paginatedItems" [tableStyle]="{'min-width':'50rem'}">
  <ng-template pTemplate="header">
    <tr><th></th><th>Name</th><th>Restaurant</th><th>Price</th><th>Stock</th><th>Category</th><th>Available</th><th></th></tr>
  </ng-template>
  <ng-template pTemplate="body" let-i>
    <tr>
      <td><img [src]="i.imageUrl || 'https://imgur.com/Zemqvh3.png'" alt="{{i.name}}" style="width:60px;height:40px;object-fit:cover" /></td>
      <td>{{i.name}}</td><td>{{i.restaurantName}}</td><td>{{i.price.toFixed(2)}}€</td><td>{{i.stock}}</td><td>{{i.category}}</td>
      <td><i class="pi" [ngClass]="i.isAvailable ? 'pi-check text-success' : 'pi-times text-danger'"></i></td>
      <td><button pButton icon="pi pi-pencil" class="p-button-text" (click)="edit(i)"></button><button pButton icon="pi pi-trash" class="p-button-danger p-button-text" (click)="deleteItem(i)"></button></td>
    </tr>
  </ng-template>
</p-table>
@if (totalPages > 1) {
<div class="mt-3 d-flex justify-content-center">
  <nav class="d-flex align-items-center gap-2">
    <button (click)="prevPage()" [disabled]="currentPage === 1" class="btn btn-outline-secondary btn-sm">Previous</button>
    <div class="d-flex gap-1">
      @for (page of [].constructor(totalPages); track $index) {
      <button (click)="goToPage($index + 1)" [ngStyle]="{'font-weight': currentPage === $index + 1 ? 'bold' : 'normal'}" class="btn btn-outline-secondary btn-sm">{{ $index + 1 }}</button>
      }
    </div>
    <button (click)="nextPage()" [disabled]="currentPage === totalPages" class="btn btn-outline-secondary btn-sm">Next</button>
  </nav>
</div>
}
<p-dialog header="Menu Item" [(visible)]="dialogVisible" [modal]="true" [style]="{'width':'500px'}">
  <div class="p-fluid">
    <div class="mb-3"><label>Name</label><input pInputText name="name" [(ngModel)]="dto.name" /></div>
    <div class="mb-3"><label>Description</label><textarea pInputTextarea name="description" [(ngModel)]="dto.description" rows="2"></textarea></div>
    <div class="mb-3"><label>Price</label><p-inputNumber name="price" [(ngModel)]="dto.price" [min]="0" [max]="9999"></p-inputNumber></div>
    <div class="mb-3"><label>Stock</label><p-inputNumber name="stock" [(ngModel)]="dto.stock" [min]="0" [max]="99999"></p-inputNumber></div>
    <div class="mb-3"><label>Category</label><p-dropdown name="category" [options]="categories" [(ngModel)]="dto.category" optionLabel="name" optionValue="name" [style]="{'width':'100%'}" placeholder="Select a category"></p-dropdown></div>
    <div class="mb-3"><label>Image URL</label><input pInputText name="imageUrl" [(ngModel)]="dto.imageUrl" /></div>
    <div class="mb-3"><label>Restaurant</label><p-dropdown name="restaurantId" [options]="restaurants" [(ngModel)]="dto.restaurantId" optionLabel="name" optionValue="id" [style]="{'width':'100%'}" placeholder="Select a Restaurant"></p-dropdown></div>
    @if (editingId) { <div class="mb-3"><p-checkbox name="isAvailable" [(ngModel)]="isAvailable" label="Available" binary="true"></p-checkbox></div> }
  </div>
  <button pButton label="Save" (click)="save()" class="mt-2 me-2"></button>
  <button pButton label="Cancel" class="p-button-secondary mt-2" (click)="dialogVisible=false"></button>
</p-dialog>
<p-toast></p-toast>
<p-confirmDialog></p-confirmDialog>
  `,
})
export class AdminMenuItemsComponent implements OnInit {
  items: IMenuItem[] = [];
  restaurants: IRestaurant[] = [];
  categories: ICategory[] = [];
  dialogVisible = false;
  editingId: number | null = null;
  isAvailable = true;
  dto: any = { name: "", description: "", price: 0, stock: 0, category: "", imageUrl: "", restaurantId: null };
  searchText = '';
  currentPage = 1;
  pageSize = 5;

  get filteredItems(): IMenuItem[] {
    if (!this.searchText) return this.items;
    const term = this.searchText.toLowerCase();
    return this.items.filter(i => i.name.toLowerCase().includes(term));
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredItems.length / this.pageSize));
  }

  get paginatedItems(): IMenuItem[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredItems.slice(start, start + this.pageSize);
  }

  private itemService = inject(MenuItemService);
  private restService = inject(RestaurantService);
  private catService = inject(CategoryService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.restService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => {
      this.restaurants = r.data;
      this.loadAllItems();
    });
    this.catService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(c => this.categories = c.data);
  }

  private loadAllItems() {
    if (!this.restaurants.length) { this.items = []; return; }
    forkJoin(this.restaurants.map(r => this.itemService.getByRestaurant(r.id))).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(responses => {
      this.items = responses.flatMap(r => r.data);
    });
  }

  onSearchChange() { this.currentPage = 1; }
  prevPage() { if (this.currentPage > 1) this.currentPage--; }
  nextPage() { if (this.currentPage < this.totalPages) this.currentPage++; }
  goToPage(page: number) { this.currentPage = page; }

  showDialog() { this.editingId = null; this.dto = { name: "", description: "", price: 0, stock: 0, category: "", imageUrl: "", restaurantId: null }; this.isAvailable = true; this.dialogVisible = true; }
  edit(i: IMenuItem) { this.editingId = i.id; this.dto = { name: i.name, description: i.description, price: i.price, stock: i.stock, category: i.category, imageUrl: i.imageUrl, restaurantId: i.restaurantId }; this.isAvailable = i.isAvailable; this.dialogVisible = true; }
  save() {
    if (this.editingId) {
      this.itemService.update(this.editingId, { ...this.dto, isAvailable: this.isAvailable }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.loadAllItems(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Updated" }); } });
    } else {
      this.itemService.create(this.dto).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.loadAllItems(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Created" }); } });
    }
  }
  deleteItem(i: IMenuItem) {
    this.confirmationService.confirm({
      message: `Delete the menu item ${i.name}?`,
      header: 'Are you sure?',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptButtonStyleClass: 'p-button-danger me-3',
      accept: () => this.itemService.delete(i.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.loadAllItems(); this.messageService.add({ severity: "success", summary: "Deleted" }); } }),
    });
  }
}
