import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { ILogin, ILoginResponse } from "../interfaces/login.interface";
import { IRegister } from "../interfaces/register.interface";
import { IApiResponse } from "../interfaces/api-response.interface";

@Injectable({
  providedIn: "root",
})
export class AppService {
  private url = environment.authAPI;

  constructor(private http: HttpClient) {}

  login(credentials: ILogin): Observable<IApiResponse<ILoginResponse>> {
    return this.http.post<IApiResponse<ILoginResponse>>(
      `${this.url}auth/login`,
      credentials
    );
  }

  register(user: IRegister): Observable<IApiResponse<ILoginResponse>> {
    return this.http.post<IApiResponse<ILoginResponse>>(
      `${this.url}auth/register`,
      user
    );
  }
}
