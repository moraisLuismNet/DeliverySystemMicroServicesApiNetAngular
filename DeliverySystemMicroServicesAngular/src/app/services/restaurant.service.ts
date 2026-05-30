import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { IRestaurant, ICreateRestaurant, IUpdateRestaurant } from "../interfaces/restaurant.interface";

@Injectable({ providedIn: "root" })
export class RestaurantService {
  private url = `${environment.restaurantsAPI}restaurants`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<IApiResponse<IRestaurant[]>> {
    return this.http.get<IApiResponse<IRestaurant[]>>(this.url);
  }

  getActive(): Observable<IApiResponse<IRestaurant[]>> {
    return this.http.get<IApiResponse<IRestaurant[]>>(`${this.url}/active`);
  }

  getById(id: number): Observable<IApiResponse<IRestaurant>> {
    return this.http.get<IApiResponse<IRestaurant>>(`${this.url}/${id}`);
  }

  create(dto: ICreateRestaurant): Observable<IApiResponse<IRestaurant>> {
    return this.http.post<IApiResponse<IRestaurant>>(this.url, dto);
  }

  update(id: number, dto: IUpdateRestaurant): Observable<IApiResponse<IRestaurant>> {
    return this.http.put<IApiResponse<IRestaurant>>(`${this.url}/${id}`, dto);
  }

  delete(id: number): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(`${this.url}/${id}`);
  }
}
