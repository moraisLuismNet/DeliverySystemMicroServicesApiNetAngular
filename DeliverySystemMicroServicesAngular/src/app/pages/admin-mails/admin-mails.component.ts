import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MessageService } from "src/app/services/message.service";
import { IEmailMessage } from "src/app/interfaces/message.interface";
import { TableModule } from "primeng/table";

@Component({
  selector: "app-admin-mails",
  imports: [CommonModule, FormsModule, TableModule],
  template: `
<h2 class="mb-4">Mail Messages</h2>
<div class="mb-3 col-md-4 px-0">
  <input type="text" class="form-control" [(ngModel)]="searchText" placeholder="Search by email or subject..." />
</div>
<p-table [value]="filteredMessages" [tableStyle]="{'min-width':'50rem'}" [paginator]="true" [rows]="10">
  <ng-template pTemplate="header">
    <tr>
      <th>To</th>
      <th>Subject</th>
      <th>Status</th>
      <th>Sent</th>
      <th>Error</th>
    </tr>
  </ng-template>
  <ng-template pTemplate="body" let-m>
    <tr>
      <td>{{m.toEmail}}</td>
      <td style="max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="{{m.subject}}">{{m.subject}}</td>
      <td><span class="badge" [ngClass]="{'bg-warning': m.status === 'Pending', 'bg-success': m.status === 'Sent', 'bg-danger': m.status === 'Failed'}">{{m.status}}</span></td>
      <td>{{m.sentAt ? (m.sentAt | date:'short') : '-'}}</td>
      <td>{{m.errorMessage || '-'}}</td>
    </tr>
  </ng-template>
</p-table>
  `,
})
export class AdminMailsComponent implements OnInit {
  messages: IEmailMessage[] = [];
  searchText = "";

  get filteredMessages(): IEmailMessage[] {
    if (!this.searchText) return this.messages;
    const term = this.searchText.toLowerCase();
    return this.messages.filter(m =>
      m.toEmail.toLowerCase().includes(term) ||
      m.subject.toLowerCase().includes(term)
    );
  }

  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() { this.load(); }

  private load() {
    this.messageService.getEmails().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
      this.messages = resp.data;
    });
  }
}
