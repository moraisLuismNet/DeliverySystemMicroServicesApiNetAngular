import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { IOrder, ICreateOrder } from "../interfaces/order.interface";

@Injectable({ providedIn: "root" })
export class OrderService {
  private url = `${environment.ordersAPI}orders`;

  constructor(private http: HttpClient) {}

  getMyOrders(): Observable<IApiResponse<IOrder[]>> {
    return this.http.get<IApiResponse<IOrder[]>>(`${this.url}/my`);
  }

  getAll(): Observable<IApiResponse<IOrder[]>> {
    return this.http.get<IApiResponse<IOrder[]>>(this.url);
  }

  getById(id: number): Observable<IApiResponse<IOrder>> {
    return this.http.get<IApiResponse<IOrder>>(`${this.url}/${id}`);
  }

  create(dto: ICreateOrder): Observable<IApiResponse<IOrder>> {
    return this.http.post<IApiResponse<IOrder>>(this.url, dto);
  }

  confirm(id: number): Observable<IApiResponse<IOrder>> {
    return this.http.post<IApiResponse<IOrder>>(`${this.url}/${id}/confirm`, {});
  }

  updateStatus(id: number, status: string): Observable<IApiResponse<IOrder>> {
    return this.http.put<IApiResponse<IOrder>>(`${this.url}/${id}/status`, JSON.stringify(status), {
      headers: { "Content-Type": "application/json" }
    });
  }

  pay(id: number): Observable<IApiResponse<{ url: string }>> {
    return this.http.post<IApiResponse<{ url: string }>>(`${this.url}/${id}/pay`, {});
  }

  cancel(id: number): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(`${this.url}/${id}`);
  }

  confirmPayment(sessionId: string): Observable<IApiResponse<boolean>> {
    return this.http.post<IApiResponse<boolean>>(`${environment.paymentAPI}payment/confirm-payment`, { sessionId });
  }

  cancelOrder(id: number): Observable<IApiResponse<object>> {
    return this.http.delete<IApiResponse<object>>(`${this.url}/${id}`);
  }
}
