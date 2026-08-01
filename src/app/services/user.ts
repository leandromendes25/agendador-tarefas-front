import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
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
          id: number;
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
          id: number;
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
  private _user = signal<UserResponse | null>(null);
  readonly user = this._user.asReadonly();
  constructor(
    private Http: HttpClient,
    private jwtHelper: JwtHelperService,
    private authService: Auth,
  ) {
    const usuarioSalvo = this.authService.getUser();
    if (usuarioSalvo) {
      this._user.set(usuarioSalvo);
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
        this.setUser(user); //está jogando o response do email para dentro do signal
      }),
    );
  }
  deleteUserByEmail(email: string, token: string): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });
    return this.Http.delete(`${this.apiUrl}/usuario/${email}`, { headers }).pipe(
      tap(() => {
        this.authService.deleteUser();
      }),
    );
  }
  getUser(): UserResponse | null {
    return this.user();
  }
  setUser(data: UserResponse | null): void {
    this._user.set(data);
  }
  saveTelephone(body: { ddd: string; numero: string }, token: string): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });
    return this.Http.post<UserResponse>(`${this.apiUrl}/usuario/telefone`, body, { headers }).pipe(
      switchMap(() => this.getUserByEmail(token)), //isso faz buscar o usuario novamente
      tap((user) => {
        this._user.set(user); //atualiza o signal com os dados mais recentes do usuário
        this.authService.saveUser(user); //atualiza o usuário salvo no AuthService para manter a consistência
      }),
    );
  }
  getEnderecoByCep(cep: string): Observable<any> {
    return this.Http.get(`${this.apiUrl}/usuario/endereco/${cep}`);
  }
  saveEndereco(
    body: {
      rua: string;
      numero: number;
      complemento: string;
      cidade: string;
      estado: string;
      cep: string;
    },
    token: string,
  ): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });
    return this.Http.post<UserResponse>(`${this.apiUrl}/usuario/endereco`, body, { headers }).pipe(
      switchMap(() => this.getUserByEmail(token)), //isso faz buscar o usuario novamente
      tap((user) => {
        this._user.set(user); //atualiza o signal com os dados mais recentes do usuário
        this.authService.saveUser(user); //atualiza o usuário salvo no AuthService para manter a consistência
      }),
    );
  }
  updateEndereco(
    id: number,
    body: {
      rua: string;
      numero: number;
      complemento: string;
      cidade: string;
      estado: string;
      cep: string;
    },
    token: string,
  ): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });
    return this.Http.put<UserResponse>(`${this.apiUrl}/usuario/endereco?id=${id}`, body, {
      headers,
    }).pipe(
      switchMap(() => this.getUserByEmail(token)), //isso faz buscar o usuario novamente
      tap((user) => {
        this._user.set(user); //atualiza o signal com os dados mais recentes do usuário
        this.authService.saveUser(user); //atualiza o usuário salvo no AuthService para manter a consistência
      }),
    );
  }
  updateTelephone(
    id: number,
    body: { ddd: string; numero: string },
    token: string,
  ): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });
    return this.Http.put<UserResponse>(`${this.apiUrl}/usuario/telefone?id=${id}`, body, {
      headers,
    }).pipe(
      switchMap(() => this.getUserByEmail(token)), //isso faz buscar o usuario novamente
      tap((user) => {
        this._user.set(user); //atualiza o signal com os dados mais recentes do usuário
        this.authService.saveUser(user); //atualiza o usuário salvo no AuthService para manter a consistência
      }),
    );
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
