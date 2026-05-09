// src/app/core/services/api.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  get<T>(path: string,
         params?: Record<string, string>): Observable<T> {
    let p = new HttpParams();
    if (params)
      Object.entries(params)
            .forEach(([k, v]) => p = p.set(k, v));
    return this.http
      .get<T>(`${this.base}${path}`, { params: p })
      .pipe(catchError(this.handleError));
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http
      .post<T>(`${this.base}${path}`, body)
      .pipe(catchError(this.handleError));
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http
      .put<T>(`${this.base}${path}`, body)
      .pipe(catchError(this.handleError));
  }

  delete<T>(path: string): Observable<T> {
    return this.http
      .delete<T>(`${this.base}${path}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    let message = 'An unexpected error occurred';
    if      (err.status === 0)   message = 'Cannot connect to server.';
    else if (err.status === 400) message = err.error?.message ?? 'Bad request';
    else if (err.status === 401) message = 'Unauthorised. Please login again.';
    else if (err.status === 403) message = 'Access denied.';
    else if (err.status === 404) message = 'Resource not found.';
    else if (err.status === 500) message = 'Server error. Please contact support.';
    return throwError(() => ({ status: err.status, message }));
  }
}