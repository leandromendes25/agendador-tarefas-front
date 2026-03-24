import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { PasswordField } from '../../shared/components/password-field/password-field';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { User, UserLoginPayload } from '../../services/user';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    PasswordField,
    ReactiveFormsModule,
    CommonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Login implements OnInit {
  form: FormGroup<{ email: FormControl<string>; senha: FormControl<string> }>;
  isLoading = false;
  constructor(
    private formBuilder: FormBuilder,
    private userService: User,
    private router: Router,
    private authService: Auth,
  ) {
    this.form = this.formBuilder.group({
      email: this.formBuilder.control('', {
        validators: [Validators.required, Validators.email],
        nonNullable: true,
      }),
      senha: this.formBuilder.control('', {
        validators: [Validators.required, Validators.minLength(6)],
        nonNullable: true,
      }),
    });
  }
  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/tasks']);
    }
  }

  get passwordControl(): FormControl {
    return this.form.get('senha') as FormControl;
  }
  get emailErrors(): string | null {
    const control = this.form.get('email');
    if (control?.hasError('required')) return 'A informação do e-mail é obrigatório.';
    if (control?.hasError('email')) return 'O email informado não é válido.';
    return null;
  }
  get senhaErrors(): string | null {
    const control = this.form.get('senha');
    if (control?.hasError('required')) return '';
    if (control?.hasError('minlength')) return 'A senha deve conter no mínimo 6 caracteres.';
    return null;
  }
  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    const formData = this.form.value as UserLoginPayload;
    this.userService
      .login(formData)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          this.authService.saveToken(response);
          this.userService.getUserByEmail(response).subscribe({
            next: (user) => {
              this.authService.saveUser(user)
            }
          });
          this.router.navigate(['/tasks']); 
        },
        error: (error) => {
          console.error('Erro ao entrar:', error);
        },
      });
  }
}
