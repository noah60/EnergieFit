import { environment } from '../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private endpoint = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<boolean> {
    if (!username || !password) return of(false);
    return this.http.post<any>(`${this.endpoint}/login`, { username, password }).pipe(
      map(res => {
        if (res && res.ok) {
          localStorage.setItem('auth', '1');
          if (res.token) localStorage.setItem('token', res.token);
          localStorage.setItem('role', (res.role || 'sportif').toLowerCase());
          return true;
        }
        return false;
      })
    );
  }

  logout() {
    localStorage.removeItem('auth');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  }

  isLoggedIn(): boolean {
    return localStorage.getItem('auth') === '1';
  }

  getRole(): string {
    return localStorage.getItem('role') || 'sportif';
  }

  isCoach(): boolean {
    return this.getRole() === 'coach';
  }

  isSportif(): boolean {
    return this.getRole() === 'sportif';
  }
}
