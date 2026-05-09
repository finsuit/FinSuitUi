// src/app/core/services/auth.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<LoginResponse | null>(this.loadUser());

  login(req: LoginRequest) {
    return this.http
      .post<LoginResponse>(
        `${environment.apiUrl}/api/auth/login`, req)
      .pipe(
        tap(res => {
          localStorage.setItem('token', res.token);
          localStorage.setItem('user',  JSON.stringify(res));
          this.currentUser.set(res);
        })
      );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }

  get isLoggedIn(): boolean {
    return !!this.token;
  }

  get branch(): string {
    return this.currentUser()?.branch ?? '';
  }

  get employee(): string {
    return this.currentUser()?.employee ?? '';
  }

  get group(): string {
    return this.currentUser()?.group ?? '';
  }

  private loadUser(): LoginResponse | null {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  }
}