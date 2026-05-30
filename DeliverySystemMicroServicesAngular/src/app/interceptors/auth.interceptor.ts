import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const userData = sessionStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        if (user.token) {
          const cloned = req.clone({
            headers: req.headers.set('Authorization', `Bearer ${user.token}`)
          });
          return next.handle(cloned);
        }
      } catch {
        // ignore parse error
      }
    }
    return next.handle(req);
  }
}
