import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RestaurantService } from "src/app/services/restaurant.service";
import { IRestaurant, ICreateRestaurant, IUpdateRestaurant } from "src/app/interfaces/restaurant.interface";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { InputTextModule } from "primeng/inputtext";
import { InputTextareaModule } from "primeng/inputtextarea";
import { ToastModule } from "primeng/toast";
import { CheckboxModule } from "primeng/checkbox";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { ConfirmationService, MessageService } from "primeng/api";

@Component({
  selector: "app-admin-restaurants",
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputTextareaModule, ToastModule, CheckboxModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  template: `
<h2 class="mb-4">Manage Restaurants</h2>
<button pButton label="New Restaurant" class="mb-3" (click)="showDialog()"></button>
<div class="mb-3 col-md-4 px-0">
  <input type="text" pInputText [(ngModel)]="searchText" (ngModelChange)="onSearchChange()" placeholder="Search by name..." class="form-control" />
</div>
<p-table [value]="paginatedRestaurants" [tableStyle]="{'min-width':'50rem'}">
  <ng-template pTemplate="header">
    <tr><th></th><th>Name</th><th>Address</th><th>Phone</th><th>Active</th><th></th></tr>
  </ng-template>
  <ng-template pTemplate="body" let-r>
    <tr>
      <td><img [src]="r.imageUrl || 'https://imgur.com/Zemqvh3.png'" alt="{{r.name}}" style="width:60px;height:40px;object-fit:cover" /></td>
      <td>{{r.name}}</td><td>{{r.address}}</td><td>{{r.phone}}</td>
      <td><i class="pi" [ngClass]="r.isActive ? 'pi-check text-success' : 'pi-times text-danger'"></i></td>
      <td><button pButton icon="pi pi-pencil" class="p-button-text" (click)="edit(r)"></button><button pButton icon="pi pi-trash" class="p-button-danger p-button-text" (click)="delete(r)"></button></td>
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
<p-dialog header="Restaurant" [(visible)]="dialogVisible" [modal]="true" [style]="{'width':'500px'}">
  <div class="p-fluid">
    <div class="mb-3"><label>Name</label><input pInputText name="name" [(ngModel)]="dto.name" /></div>
    <div class="mb-3"><label>Description</label><textarea pInputTextarea name="description" [(ngModel)]="dto.description" rows="3"></textarea></div>
    <div class="mb-3"><label>Address</label><input pInputText name="address" [(ngModel)]="dto.address" /></div>
    <div class="mb-3"><label>Phone</label><input pInputText name="phone" [(ngModel)]="dto.phone" /></div>
    <div class="mb-3"><label>Image URL</label><input pInputText name="imageUrl" [(ngModel)]="dto.imageUrl" /></div>
    @if (editingId) {
    <div class="mb-3"><p-checkbox name="isActive" [(ngModel)]="isActive" label="Active" binary="true"></p-checkbox></div>
    }
  </div>
  <button pButton label="Save" (click)="save()" class="mt-2 me-2"></button>
  <button pButton label="Cancel" class="p-button-secondary mt-2" (click)="dialogVisible=false"></button>
</p-dialog>
<p-toast></p-toast>
<p-confirmDialog></p-confirmDialog>
  `,
})
export class AdminRestaurantsComponent implements OnInit {
  restaurants: IRestaurant[] = [];
  dialogVisible = false;
  editingId: number | null = null;
  isActive = true;
  dto: ICreateRestaurant = { name: "", description: "", address: "", phone: "", imageUrl: "" };
  searchText = '';
  currentPage = 1;
  pageSize = 5;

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

  private service = inject(RestaurantService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() { this.load(); }

  private load() {
    this.service.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => {
      this.restaurants = r.data;
    });
  }

  onSearchChange() { this.currentPage = 1; }

  prevPage() { if (this.currentPage > 1) this.currentPage--; }

  nextPage() { if (this.currentPage < this.totalPages) this.currentPage++; }

  goToPage(page: number) { this.currentPage = page; }

  showDialog() { this.editingId = null; this.dto = { name: "", description: "", address: "", phone: "", imageUrl: "" }; this.isActive = true; this.dialogVisible = true; }
  edit(r: IRestaurant) { this.editingId = r.id; this.dto = { name: r.name, description: r.description, address: r.address, phone: r.phone, imageUrl: r.imageUrl }; this.isActive = r.isActive; this.dialogVisible = true; }
  save() {
    if (this.editingId) {
      this.service.update(this.editingId, { ...this.dto, isActive: this.isActive }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Updated" }); } });
    } else {
      this.service.create(this.dto).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Created" }); } });
    }
  }
  delete(r: IRestaurant) {
    this.confirmationService.confirm({
      message: `Delete the restaurant ${r.name}?`,
      header: 'Are you sure?',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptButtonStyleClass: 'p-button-danger me-3',
      accept: () => this.service.delete(r.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.messageService.add({ severity: "success", summary: "Deleted" }); } }),
    });
  }
}
