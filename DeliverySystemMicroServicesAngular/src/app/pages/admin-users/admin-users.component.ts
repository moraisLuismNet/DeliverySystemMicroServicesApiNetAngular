import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { UserAdminService } from "src/app/services/user-admin.service";
import { IUser, ICreateUser } from "src/app/interfaces/user.interface";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { DialogModule } from "primeng/dialog";
import { InputTextModule } from "primeng/inputtext";
import { DropdownModule } from "primeng/dropdown";
import { CheckboxModule } from "primeng/checkbox";
import { ToastModule } from "primeng/toast";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { MessageService, ConfirmationService } from "primeng/api";

@Component({
  selector: "app-admin-users",
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, DropdownModule, CheckboxModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  template: `
<h2 class="mb-4">Manage Users</h2>
<button pButton label="New User" class="mb-3" (click)="showDialog()"></button>
<div class="mb-3 col-md-4 px-0">
  <input type="text" class="form-control" [(ngModel)]="searchText" placeholder="Search by email or name..." />
</div>
<p-table [value]="filteredUsers" [tableStyle]="{'min-width':'50rem'}" [paginator]="true" [rows]="10">
  <ng-template pTemplate="header">
    <tr><th>Email</th><th>Name</th><th>Role</th><th>Phone</th><th>Active</th><th>Action</th></tr>
  </ng-template>
  <ng-template pTemplate="body" let-u>
    <tr>
      <td>{{u.email}}</td><td>{{u.name}}</td><td>{{u.role}}</td><td>{{u.phoneNumber}}</td>
      <td><i class="pi" [ngClass]="u.isActive ? 'pi-check text-success' : 'pi-times text-danger'"></i></td>
      <td><button pButton icon="pi pi-pencil" class="p-button-text" (click)="edit(u)"></button><button pButton icon="pi pi-trash" class="p-button-danger p-button-text" (click)="deleteUser(u)"></button></td>
    </tr>
  </ng-template>
</p-table>
<p-dialog header="User" [(visible)]="dialogVisible" [modal]="true" [style]="{'width':'400px'}">
  <div class="p-fluid">
    <div class="mb-3"><label>Email</label><input pInputText name="email" [(ngModel)]="dto.email" [disabled]="!!editingEmail" /></div>
    <div class="mb-3"><label>Name</label><input pInputText name="name" [(ngModel)]="dto.name" /></div>
    <div class="mb-3"><label>Password</label><input pInputText name="password" [(ngModel)]="dto.password" type="password" [disabled]="!!editingEmail" /></div>
    <div class="mb-3"><label>Phone</label><input pInputText name="phoneNumber" [(ngModel)]="dto.phoneNumber" /></div>
    <div class="mb-3"><label>Role</label><p-dropdown name="role" [options]="roleOptions" [(ngModel)]="dto.role" [style]="{'width':'100%'}"></p-dropdown></div>
    @if (editingEmail) { <div class="mb-3"><p-checkbox name="isActive" [(ngModel)]="isActive" label="Active" binary="true"></p-checkbox></div> }
  </div>
  <button pButton label="Save" (click)="save()" class="mt-2 me-2"></button>
  <button pButton label="Cancel" class="p-button-secondary mt-2" (click)="dialogVisible=false"></button>
</p-dialog>
<p-toast></p-toast>
<p-confirmDialog></p-confirmDialog>
  `,
})
export class AdminUsersComponent implements OnInit {
  users: IUser[] = [];
  searchText = "";

  get filteredUsers(): IUser[] {
    if (!this.searchText) return this.users;
    const term = this.searchText.toLowerCase();
    return this.users.filter(u =>
      u.email.toLowerCase().includes(term) ||
      u.name.toLowerCase().includes(term)
    );
  }

  dialogVisible = false;
  editingEmail: string | null = null;
  isActive = true;
  roleOptions = ["Admin", "Customer"];
  dto: ICreateUser = { email: "", name: "", password: "", role: "Customer", phoneNumber: "" };
  private service = inject(UserAdminService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() { this.load(); }
  private load() { this.service.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(r => this.users = r.data); }
  showDialog() { this.editingEmail = null; this.dto = { email: "", name: "", password: "", role: "Customer", phoneNumber: "" }; this.isActive = true; this.dialogVisible = true; }
  edit(u: IUser) { this.editingEmail = u.email; this.dto = { email: u.email, name: u.name, password: "", role: u.role, phoneNumber: u.phoneNumber }; this.isActive = u.isActive; this.dialogVisible = true; }
  save() {
    if (this.editingEmail) {
      this.service.update(this.editingEmail, { name: this.dto.name, role: this.dto.role, phoneNumber: this.dto.phoneNumber, isActive: this.isActive }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Updated" }); } });
    } else {
      this.service.create(this.dto).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.dialogVisible = false; this.messageService.add({ severity: "success", summary: "Created" }); } });
    }
  }
  deleteUser(u: IUser) {
    this.confirmationService.confirm({
      message: `Delete the user ${u.name}?`,
      header: 'Are you sure?',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptButtonStyleClass: 'p-button-danger me-3',
      accept: () => this.service.delete(u.email).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.load(); this.messageService.add({ severity: "success", summary: "Deleted" }); } }),
    });
  }
}
