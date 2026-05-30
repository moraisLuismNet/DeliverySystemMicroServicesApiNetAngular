import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { ICategory, ICreateCategory, IUpdateCategory } from "../interfaces/category.interface";

@Injectable({ providedIn: "root" })
export class CategoryService {
  private url = `${environment.restaurantsAPI}categories`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<IApiResponse<ICategory[]>> {
    return this.http.get<IApiResponse<ICategory[]>>(this.url);
  }

  getActive(): Observable<IApiResponse<ICategory[]>> {
    return this.http.get<IApiResponse<ICategory[]>>(`${this.url}/active`);
  }

  getById(id: number): Observable<IApiResponse<ICategory>> {
    return this.http.get<IApiResponse<ICategory>>(`${this.url}/${id}`);
  }

  create(dto: ICreateCategory): Observable<IApiResponse<ICategory>> {
    return this.http.post<IApiResponse<ICategory>>(this.url, dto);
  }

  update(id: number, dto: IUpdateCategory): Observable<IApiResponse<ICategory>> {
    return this.http.put<IApiResponse<ICategory>>(`${this.url}/${id}`, dto);
  }

  delete(id: number): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(`${this.url}/${id}`);
  }
}
