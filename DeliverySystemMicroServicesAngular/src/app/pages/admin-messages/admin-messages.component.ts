import { Component, OnInit, inject, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MessageService } from "src/app/services/message.service";
import { IWhatsAppMessage } from "src/app/interfaces/message.interface";
import { TableModule } from "primeng/table";
import { TooltipModule } from "primeng/tooltip";
import { ButtonModule } from "primeng/button";
import { interval, switchMap, takeWhile } from "rxjs";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";

@Component({
  selector: "app-admin-messages",
  imports: [CommonModule, FormsModule, TableModule, TooltipModule, ButtonModule],
  template: `
<h2 class="mb-4">WhatsApp Messages</h2>

<div class="card mb-4 p-3">
  <div class="d-flex align-items-center gap-3">
    <strong>WhatsApp Connection:</strong>
    @if (sessionStatus === "ready") {
      <span class="text-success">✓ Linked to {{sessionPhone}}</span>
    } @else if (showQr && qrImageSafe) {
      <div class="text-center">
        <p class="text-muted mb-2">Scan this QR with WhatsApp to link the session</p>
        <img [src]="qrImageSafe" alt="WhatsApp QR" style="width:256px;height:256px;" />
        <p class="text-muted mt-2"><small>Waiting for scan... ({{pollCount}}s)</small></p>
      </div>
    } @else {
      <button pButton type="button" label="Link WhatsApp" icon="pi pi-whatsapp" (click)="linkWhatsApp()" [loading]="linking"></button>
    }
  </div>
</div>

<div class="mb-3 col-md-4 px-0">
  <input type="text" class="form-control" [(ngModel)]="searchText" placeholder="Search by phone or message..." />
</div>
<p-table [value]="filteredMessages" [tableStyle]="{'min-width':'50rem'}" [paginator]="true" [rows]="10">
<ng-template pTemplate="header">
  <tr>
    <th>Phone</th>
    <th>Message</th>
    <th>Order</th>
    <th>Status</th>
    <th>Error</th>
  </tr>
</ng-template>
<ng-template pTemplate="body" let-m>
  <tr>
    <td>{{m.phoneNumber}}</td>
    <td style="max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" [pTooltip]="m.body">{{m.body}}</td>
    <td>#{{m.orderId}}</td>
    <td><span class="badge" [ngClass]="{'bg-warning': m.status === 'Pending', 'bg-success': m.status === 'Sent', 'bg-danger': m.status === 'Failed'}">{{m.status}}</span></td>
    <td>{{m.errorMessage || '-'}}</td>
  </tr>
</ng-template>
</p-table>
  `,
})
export class AdminMessagesComponent implements OnInit {
  messages: IWhatsAppMessage[] = [];
  searchText = "";
  sessionStatus: string = "unknown";
  sessionPhone: string | null = null;
  showQr = false;
  linking = false;
  qrImageSafe: SafeResourceUrl | null = null;
  pollCount = 0;
  private polling = false;

  get filteredMessages(): IWhatsAppMessage[] {
    if (!this.searchText) return this.messages;
    const term = this.searchText.toLowerCase();
    return this.messages.filter(m =>
      m.phoneNumber.toLowerCase().includes(term) ||
      m.body.toLowerCase().includes(term)
    );
  }

  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);
  private sanitizer = inject(DomSanitizer);

  ngOnInit() {
    this.load();
    this.checkSessionStatus();
  }

  linkWhatsApp() {
    this.linking = true;
    this.messageService.getSessionStatus().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: statusResp => {
        if (statusResp.data.status === "ready") {
          this.linking = false;
          this.sessionStatus = "ready";
          this.sessionPhone = statusResp.data.phone;
          this.showQr = false;
          return;
        }
        this.messageService.getQrImage().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: qrResp => {
            this.linking = false;
            this.sessionStatus = "waiting";
            this.showQr = true;
            this.qrImageSafe = this.sanitizer.bypassSecurityTrustResourceUrl(qrResp.data.qrCode);
            this.startPolling();
          },
          error: () => {
            this.linking = false;
          }
        });
      },
      error: () => {
        this.linking = false;
      }
    });
  }

  private checkSessionStatus() {
    this.messageService.getSessionStatus().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
      this.sessionStatus = resp.data.status;
      this.sessionPhone = resp.data.phone;
    });
  }

  private startPolling() {
    if (this.polling) return;
    this.polling = true;
    this.pollCount = 0;
    interval(3000).pipe(
      takeWhile(() => this.polling),
      switchMap(() => this.messageService.getSessionStatus()),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(resp => {
      this.pollCount++;
      if (resp.data.status === "ready") {
        this.sessionStatus = "ready";
        this.sessionPhone = resp.data.phone;
        this.showQr = false;
        this.polling = false;
      }
    });
  }

  private load() {
    this.messageService.getWhatsApp().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
      this.messages = resp.data;
    });
  }
}
