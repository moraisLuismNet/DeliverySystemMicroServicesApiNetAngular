import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";
import { IApiResponse } from "../interfaces/api-response.interface";
import { IUser, ICreateUser, IUpdateUser } from "../interfaces/user.interface";

@Injectable({ providedIn: "root" })
export class UserAdminService {
  private url = `${environment.authAPI}users`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<IApiResponse<IUser[]>> {
    return this.http.get<IApiResponse<IUser[]>>(this.url);
  }

  getByEmail(email: string): Observable<IApiResponse<IUser>> {
    return this.http.get<IApiResponse<IUser>>(`${this.url}/${email}`);
  }

  create(dto: ICreateUser): Observable<IApiResponse<IUser>> {
    return this.http.post<IApiResponse<IUser>>(this.url, dto);
  }

  update(email: string, dto: IUpdateUser): Observable<IApiResponse<IUser>> {
    return this.http.put<IApiResponse<IUser>>(`${this.url}/${email}`, dto);
  }

  delete(email: string): Observable<IApiResponse<null>> {
    return this.http.delete<IApiResponse<null>>(`${this.url}/${email}`);
  }
}
