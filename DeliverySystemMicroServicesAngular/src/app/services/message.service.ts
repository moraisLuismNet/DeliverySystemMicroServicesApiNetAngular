import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { IMessageList, IWhatsAppMessage, IEmailMessage } from "../interfaces/message.interface";

@Injectable({ providedIn: "root" })
export class MessageService {
  private url = `${environment.notificationAPI}messages`;
  private authUrl = environment.authAPI;

  constructor(private http: HttpClient) {}

  getAll(): Observable<IApiResponse<IMessageList>> {
    return this.http.get<IApiResponse<IMessageList>>(this.url);
  }

  getWhatsApp(): Observable<IApiResponse<IWhatsAppMessage[]>> {
    return this.http.get<IApiResponse<IWhatsAppMessage[]>>(`${this.url}/whatsapp`);
  }

  getEmails(): Observable<IApiResponse<IEmailMessage[]>> {
    return this.http.get<IApiResponse<IEmailMessage[]>>(`${this.url}/emails`);
  }

  getQrImage(): Observable<IApiResponse<{ qrCode: string }>> {
    return this.http.get<IApiResponse<{ qrCode: string }>>(`${this.authUrl}auth/qr/current`);
  }

  getSessionStatus(): Observable<IApiResponse<{ status: string; phone: string | null }>> {
    return this.http.get<IApiResponse<{ status: string; phone: string | null }>>(`${this.authUrl}auth/session/status`);
  }
}
