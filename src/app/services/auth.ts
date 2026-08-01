import { ThisReceiver } from '@angular/compiler';
import { Injectable } from '@angular/core';
import { ThumbPosition } from '@angular/material/slider/testing';
import { UserResponse } from './user';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER = 'logged_user'; //serve para guardar os dados do usuario logado, como nome, email, etc. para exibir no top menu

  saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  } //utilizamos o Sringfy pq o localstorage só aceita string
  saveUser(user: UserResponse): void {
    localStorage.setItem(this.USER, JSON.stringify(user));
  }
  getUser(): UserResponse | null {
    const user = localStorage.getItem(this.USER);
    if (!user) return null;
    return JSON.parse(user) as UserResponse;
  }
  deleteUser(): void {
    if (this.getUser()) {
      localStorage.removeItem(this.USER);
      localStorage.removeItem(this.TOKEN_KEY);
    }
  }
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER);
  }
}
