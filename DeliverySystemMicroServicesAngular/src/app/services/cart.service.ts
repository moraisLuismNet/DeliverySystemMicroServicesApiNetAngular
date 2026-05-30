import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, BehaviorSubject } from "rxjs";
import { tap } from "rxjs/operators";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { ICart, IAddToCart, IUpdateCartItem } from "../interfaces/cart.interface";
import { AuthGuard } from "../guards/auth-guard.service";

@Injectable({ providedIn: "root" })
export class CartService {
  private url = `${environment.cartAPI}cart`;
  private cartSubject = new BehaviorSubject<ICart | null>(null);
  cart$ = this.cartSubject.asObservable();
  private itemCountSubject = new BehaviorSubject<number>(0);
  itemCount$ = this.itemCountSubject.asObservable();

  constructor(private http: HttpClient, private authGuard: AuthGuard) {}

  getAll(): Observable<IApiResponse<ICart[]>> {
    return this.http.get<IApiResponse<ICart[]>>(`${this.url}/admin`);
  }

  private totalItems(cart: ICart): number {
    return cart.items.reduce((sum, i) => sum + i.quantity, 0);
  }

  getCart(): Observable<IApiResponse<ICart>> {
    return this.http.get<IApiResponse<ICart>>(this.url).pipe(
      tap(resp => {
        this.cartSubject.next(resp.data);
        this.itemCountSubject.next(this.totalItems(resp.data));
      })
    );
  }

  addItem(dto: IAddToCart): Observable<IApiResponse<ICart>> {
    return this.http.post<IApiResponse<ICart>>(`${this.url}/items`, dto).pipe(
      tap(resp => {
        this.cartSubject.next(resp.data);
        this.itemCountSubject.next(this.totalItems(resp.data));
      })
    );
  }

  updateItem(dto: IUpdateCartItem): Observable<IApiResponse<ICart>> {
    return this.http.put<IApiResponse<ICart>>(`${this.url}/items`, dto).pipe(
      tap(resp => {
        this.cartSubject.next(resp.data);
        this.itemCountSubject.next(this.totalItems(resp.data));
      })
    );
  }

  removeItem(cartItemId: number): Observable<IApiResponse<ICart>> {
    return this.http.delete<IApiResponse<ICart>>(`${this.url}/items/${cartItemId}`).pipe(
      tap(resp => {
        this.cartSubject.next(resp.data);
        this.itemCountSubject.next(this.totalItems(resp.data));
      })
    );
  }

  clearCart(): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(this.url).pipe(
      tap(() => {
        this.cartSubject.next(null);
        this.itemCountSubject.next(0);
      })
    );
  }

  clearCartSilent(): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(`${this.url}?restoreStock=false`).pipe(
      tap(() => {
        this.cartSubject.next(null);
        this.itemCountSubject.next(0);
      })
    );
  }

  refreshCart(): void {
    if (this.authGuard.isLoggedIn()) {
      this.getCart().subscribe();
    }
  }

  checkout(dto: { restaurantId?: number; deliveryAddress: string; reference: string; origin: string }): Observable<IApiResponse<{ url: string }>> {
    return this.http.post<IApiResponse<{ url: string }>>(`${this.url}/checkout`, dto);
  }

  restoreCart(): Observable<IApiResponse<null>> {
    return this.http.post<IApiResponse<null>>(`${this.url}/restore`, {});
  }
}
