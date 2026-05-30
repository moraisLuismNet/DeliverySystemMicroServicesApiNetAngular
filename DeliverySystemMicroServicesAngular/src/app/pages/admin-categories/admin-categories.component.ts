import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { CategoryService } from "src/app/services/category.service";
import { RestaurantService } from "src/app/services/restaurant.service";
import { MenuItemService } from "src/app/services/menu-item.service";
import { ICategory, ICreateCategory } from "src/app/interfaces/category.interface";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { InputTextModule } from "primeng/inputtext";
import { ToastModule } from "primeng/toast";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { ConfirmationService, MessageService } from "primeng/api";

@Component({
  selector: "app-admin-categories",
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  template: `
<h2 class="mb-4">Manage Categories</h2>
<button pButton label="New Category" class="mb-3" (click)="showDialog()"></button>
<div class="mb-3 col-md-4 px-0">
  <input type="text" pInputText [(ngModel)]="searchText" (ngModelChange)="onSearchChange()" placeholder="Search by name..." class="form-control" />
</div>
<p-table [value]="paginatedCategories" [tableStyle]="{'min-width':'40rem'}">
  <ng-template pTemplate="header">
    <tr><th>Name</th><th>Description</th><th>Active</th><th></th></tr>
  </ng-template>
  <ng-template pTemplate="body" let-c>
    <tr>
      <td>{{c.name}}</td><td>{{c.description || '-'}}</td>
      <td><i class="pi" [ngClass]="c.isActive ? 'pi-check text-success' : 'pi-times text-danger'"></i></td>
      <td>
        <button pButton icon="pi pi-pencil" class="p-button-text" (click)="edit(c)"></button>
        <button pButton icon="pi pi-trash" class="p-button-danger p-button-text" [disabled]="usedCategories.has(c.name)" (click)="deleteCategory(c)"></button>
      </td>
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
<p-dialog header="Category" [(visible)]="dialogVisible" [modal]="true" [style]="{'width':'400px'}">
  <div class="p-fluid">
    <div class="mb-3"><label>Name</label><input pInputText name="name" [(ngModel)]="dto.name" /></div>
    <div class="mb-3"><label>Description</label><input pInputText name="description" [(ngModel)]="dto.description" /></div>
  </div>
  <button pButton label="Save" (click)="save()" class="mt-2 me-2"></button>
  <button pButton label="Cancel" class="p-button-secondary mt-2" (click)="dialogVisible=false"></button>
</p-dialog>
<p-toast></p-toast>
<p-confirmDialog></p-confirmDialog>
  `,
})
export class AdminCategoriesComponent implements OnInit {
  categories: ICategory[] = [];
  dialogVisible = false;
  editingId: number | null = null;
  dto: ICreateCategory = { name: "", description: "" };
  searchText = '';
  currentPage = 1;
  pageSize = 5;
  usedCategories: Set<string> = new Set();

  get filteredCategories(): ICategory[] {
    if (!this.searchText) return this.categories;
    const term = this.searchText.toLowerCase();
    return this.categories.filter(c => c.name.toLowerCase().includes(term));
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredCategories.length / this.pageSize));
  }

  get paginatedCategories(): ICategory[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredCategories.slice(start, start + this.pageSize);
  }

  private service = inject(CategoryService);
  private restService = inject(RestaurantService);
  private menuItemService = inject(MenuItemService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() { this.load(); }

  private load() {
    this.service.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => {
      this.categories = r.data;
    });
    this.restService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => {
      this.usedCategories = new Set();
      r.data.forEach(rest => {
        this.menuItemService.getByRestaurant(rest.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
          resp.data.forEach(item => this.usedCategories.add(item.category));
        });
      });
    });
  }

  onSearchChange() { this.currentPage = 1; }
  prevPage() { if (this.currentPage > 1) this.currentPage--; }
  nextPage() { if (this.currentPage < this.totalPages) this.currentPage++; }
  goToPage(page: number) { this.currentPage = page; }

  showDialog() { this.editingId = null; this.dto = { name: "", description: "" }; this.dialogVisible = true; }
  edit(c: ICategory) { this.editingId = c.id; this.dto = { name: c.name, description: c.description || "" }; this.dialogVisible = true; }
  save() {
    if (this.editingId) {
      this.service.update(this.editingId, { ...this.dto, isActive: true }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Updated" }); } });
    } else {
      this.service.create(this.dto).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Created" }); } });
    }
  }
  deleteCategory(c: ICategory) {
    this.confirmationService.confirm({
      message: `Delete the category ${c.name}?`,
      header: 'Are you sure?',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptButtonStyleClass: 'p-button-danger me-3',
      accept: () => this.service.delete(c.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.messageService.add({ severity: "success", summary: "Deleted" }); } }),
    });
  }
}
