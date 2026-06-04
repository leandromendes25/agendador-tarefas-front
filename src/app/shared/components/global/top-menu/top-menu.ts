import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { RouterState } from '../../../../core/router/router-state';
import { Auth } from '../../../../services/auth';
import { User } from '../../../../services/user';
@Component({
  selector: 'app-top-menu',
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, RouterLink, MatMenuModule],
  templateUrl: './top-menu.html',
  styleUrl: './top-menu.scss',
})
export class TopMenu implements OnInit, OnDestroy {
  appLogo = 'assets/logo-agendador-javanauta.png';
  inscricaoRota!: Subscription;
  rotaAtual: string = '';
  private routerService = inject(RouterState);
  private authService = inject(Auth);
  private router = inject(Router);
  private userService = inject(User);
  ngOnInit(): void {
    this.inscricaoRota = this.routerService.rotaAtual$.subscribe((url) => {
      this.rotaAtual = url;
    });
  }
  ngOnDestroy(): void {
    this.inscricaoRota.unsubscribe(); //desinscreve para evitar vazamento de memória
  }
  estaNaRotaRegister(): boolean {
    return this.rotaAtual === '/register';
  }
  estaNaRotaLogin(): boolean {
    return this.rotaAtual === '/login';
  }
  get estaLogado(): boolean {
    return this.authService.isLoggedIn();
  }
  pegarInicialUsuario(): string {
    const user = this.userService.getUser();
    if (user && user.nome) {
      return user.nome.charAt(0).toUpperCase();
    }
    return '?';
  }
  logout(): void {
    this.authService.logout();

    this.router.navigate(['/login']);
  }
}
