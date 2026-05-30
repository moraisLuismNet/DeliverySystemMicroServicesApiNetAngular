import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { IMenuItem, ICreateMenuItem, IUpdateMenuItem } from "../interfaces/menu-item.interface";

@Injectable({ providedIn: "root" })
export class MenuItemService {
  private url = `${environment.restaurantsAPI}menuitems`;

  constructor(private http: HttpClient) {}

  getByRestaurant(restaurantId: number): Observable<IApiResponse<IMenuItem[]>> {
    return this.http.get<IApiResponse<IMenuItem[]>>(`${this.url}/byRestaurant/${restaurantId}`);
  }

  getAvailableByRestaurant(restaurantId: number): Observable<IApiResponse<IMenuItem[]>> {
    return this.http.get<IApiResponse<IMenuItem[]>>(`${this.url}/available/${restaurantId}`);
  }

  getById(id: number): Observable<IApiResponse<IMenuItem>> {
    return this.http.get<IApiResponse<IMenuItem>>(`${this.url}/${id}`);
  }

  create(dto: ICreateMenuItem): Observable<IApiResponse<IMenuItem>> {
    return this.http.post<IApiResponse<IMenuItem>>(this.url, dto);
  }

  update(id: number, dto: IUpdateMenuItem): Observable<IApiResponse<IMenuItem>> {
    return this.http.put<IApiResponse<IMenuItem>>(`${this.url}/${id}`, dto);
  }

  delete(id: number): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(`${this.url}/${id}`);
  }
}
