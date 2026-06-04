import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Auth } from './auth';

export interface UserRegisterPayload {
  nome: string;
  email: string;
  senha: string;
  enderecos?:
    | [
        {
          rua: string;
          numero: number;
          complemento: string;
          cidade: string;
          estado: string;
          cep: string;
        },
      ]
    | null;
  telefones?:
    | [
        {
          numero: string;
          ddd: string;
        },
      ]
    | null;
}

export interface UserResponse {
  nome: string;
  email: string;
  enderecos:
    | [
        {
          rua: string;
          numero: number;
          complemento: string;
          cidade: string;
          estado: string;
          cep: string;
        },
      ]
    | null;
  telefones:
    | [
        {
          numero: string;
          ddd: string;
        },
      ]
    | null;
}

export interface UserLoginPayload {
  email: string;
  senha: string;
}

@Injectable({
  providedIn: 'root',
})
export class User {
  private apiUrl = 'http://localhost:8083';
  user = signal<UserResponse | null>(null);
  constructor(
    private Http: HttpClient,
    private jwtHelper: JwtHelperService,
    private authService: Auth,
  ) {
    const usuarioSalvo = this.authService.getUser();
    if (usuarioSalvo) {
      this.user.set(usuarioSalvo);
    }
  }

  register(body: UserRegisterPayload): Observable<UserResponse> {
    return this.Http.post<UserResponse>(`${this.apiUrl}/usuario`, body);
  }
  login(body: UserLoginPayload): Observable<string> {
    return this.Http.post<string>(`${this.apiUrl}/usuario/login`, body, {
      responseType: 'text' as 'json',
    });
  }
  getUserByEmail(token: string): Observable<UserResponse> {
    const email = this.getEmailFromToken(token);
    if (!email) throw new Error('Token invalido');

    const headers = new HttpHeaders({ Authorization: `${token}` });
    return this.Http.get<UserResponse>(`${this.apiUrl}/usuario?email=${email}`, { headers }).pipe(
      tap((user) => {
        this.user.set(user); //está jogando o response do email para dentro do signal
      }),
    );
  }

  getUser(): UserResponse | null {
    return this.user();
  }
  getEmailFromToken(token: string): string {
    try {
      const decoded = this.jwtHelper.decodeToken(token);
      return decoded?.sub || null;
    } catch (error) {
      return '';
    }
  }
}
