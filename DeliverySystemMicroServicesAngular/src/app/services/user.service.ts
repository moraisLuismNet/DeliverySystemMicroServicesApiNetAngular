import { Injectable, OnDestroy } from "@angular/core";
import { BehaviorSubject, Subject } from "rxjs";
import { Router } from "@angular/router";
import { IUserSession } from "../interfaces/login.interface";

@Injectable({
  providedIn: "root",
})
export class UserService implements OnDestroy {
  private readonly STORAGE_KEY = "user";
  private readonly destroy$ = new Subject<void>();

  private readonly emailSubject = new BehaviorSubject<string | null>(null);
  private readonly roleSubject = new BehaviorSubject<string | null>(null);
  private readonly nameSubject = new BehaviorSubject<string | null>(null);

  readonly email$ = this.emailSubject.asObservable();
  readonly role$ = this.roleSubject.asObservable();
  readonly name$ = this.nameSubject.asObservable();

  constructor(private readonly router: Router) {
    this.initializeFromStorage();
  }

  private initializeFromStorage(): void {
    const userData = sessionStorage.getItem(this.STORAGE_KEY);
    if (userData) {
      try {
        const user: IUserSession = JSON.parse(userData);
        if (user?.email) {
          this.emailSubject.next(user.email);
          this.roleSubject.next(user.role || null);
          this.nameSubject.next(user.name || null);
        }
      } catch {
        sessionStorage.removeItem(this.STORAGE_KEY);
      }
    }
  }

  setEmail(email: string): void {
    this.emailSubject.next(email);
  }

  setRole(role: string): void {
    this.roleSubject.next(role);
  }

  setName(name: string): void {
    this.nameSubject.next(name);
  }

  get email(): string | null {
    return this.emailSubject.value;
  }

  getRole(): string | null {
    return this.roleSubject.value;
  }

  isAdmin(): boolean {
    return this.roleSubject.value === "Admin";
  }

  redirectBasedOnRole(): void {
    this.router.navigate([this.isAdmin() ? "/restaurants" : "/"]);
  }

  logout(): void {
    sessionStorage.removeItem(this.STORAGE_KEY);
    this.emailSubject.next(null);
    this.roleSubject.next(null);
    this.nameSubject.next(null);
    this.router.navigate(["/login"]);
  }

  clearUser(): void {
    sessionStorage.removeItem(this.STORAGE_KEY);
    this.emailSubject.next(null);
    this.roleSubject.next(null);
    this.nameSubject.next(null);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
