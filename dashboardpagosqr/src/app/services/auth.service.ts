    import { Injectable } from '@angular/core';
    import { HttpClient } from '@angular/common/http';
    import { Router } from '@angular/router';
    import { tap } from 'rxjs/operators';
    import { Observable } from 'rxjs';

    @Injectable({ providedIn: 'root' })
    export class AuthService {
    private api = 'http://localhost:8080/api/auth/login';

    constructor(private http: HttpClient, private router: Router) {}

    login(username: string, password: string): Observable<any> {
        return this.http.post<{token: string}>(this.api, { username, password })
        .pipe(tap(res => {
            if (res?.token) {
            localStorage.setItem('token', res.token);
            }
        }));
    }

    logout() {
        localStorage.removeItem('token');
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }
    }
