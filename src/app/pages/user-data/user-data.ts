import { Component, inject } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';

import { MatFormField, MatLabel } from '@angular/material/select';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../services/user';
import { DialogFields, ModalDialog } from '../../shared/components/modal-dialog/modal-dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Auth } from '../../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-data',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInputModule,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatIconModule,
    MatButtonModule,
    MatListModule,
  ],
  templateUrl: './user-data.html',
  styleUrl: './user-data.scss',
})
export class UserData {
  private formBuilder = inject(FormBuilder);
  private userService = inject(User);
  private dialog = inject(MatDialog);
  private authService = inject(Auth);
  private router = inject(Router);
  user = this.userService.user;

  form: FormGroup = this.formBuilder.group({
    nome: [{ value: this.user()?.nome || '', disabled: true }],
    email: [{ value: this.user()?.email || '', disabled: true }],
  });

  cadastrarEndereco() {
    const token = this.authService.getToken();
    if (!token) return;

    const formConfig: DialogFields[] = [
      {
        name: 'cep',
        label: 'CEP',
        button: {
          icon: 'edit',
          callback: (cep: string) => this.buscarEnderecoPeloCep(cep, dialogRef),
        },
        validators: [Validators.required],
      },
      { name: 'rua', label: 'Rua' },

      { name: 'numero', label: 'Numero', type: 'number' },
      { name: 'complemento', label: 'Complemento' },
      { name: 'cidade', label: 'Cidade' },
      { name: 'estado', label: 'Estado' },
    ];
    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Cadastrar Endereço', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.userService.saveEndereco(result, token).subscribe({
          next: (result) => console.log('Endereco salvo com sucesso', result),
          error: (error) => console.error('Erro ao salvar endereco', error),
        });
      }
    });
  }
  //como estamos passando tudo para um modal, é necessário passa-lo como parametro
  buscarEnderecoPeloCep(cep: string, dialogRef: MatDialogRef<ModalDialog, any>) {
    this.userService.getEnderecoByCep(cep).subscribe({
      next: (result) => {
        //nos permite setar os valores do form dentro do modal
        dialogRef.componentInstance.form.patchValue({
          rua: result.logradouro, //não tem auto complete pelo result não ter interface.
          numero: result.numero, //para pegar os valores, olhe nos response no swagger
          complemento: result.complemento,
          cidade: result.localidade,
          estado: result.uf,
        });
      },
      error: (error) => console.warn('Erro ao buscar endereco pelo cep', error),
    });
  }
  editarEndereco(endereco: {
    id: number;
    rua: string;
    numero: number;
    complemento: string;
    cidade: string;
    estado: string;
    cep: string;
  }) {
    const token = this.authService.getToken();
    if (!token) return;

    const formConfig: DialogFields[] = [
      {
        name: 'cep',
        label: 'CEP',
        button: {
          icon: 'search',
          callback: (cep: string) => this.buscarEnderecoPeloCep(cep, dialogRef),
        },
        value: endereco.cep,
        validators: [Validators.required],
      },
      { name: 'rua', label: 'Rua', value: endereco.rua },
      { name: 'numero', label: 'Numero', value: endereco.numero, type: 'number' },
      { name: 'complemento', label: 'Complemento', value: endereco.complemento },
      { name: 'cidade', label: 'Cidade', value: endereco.cidade },
      { name: 'estado', label: 'Estado', value: endereco.estado },
    ];
    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Cadastrar Endereço', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.userService.updateEndereco(endereco.id, result, token).subscribe({
          next: (result) => console.log('Endereco salvo com sucesso', result),
          error: (error) => console.error('Erro ao salvar endereco', error),
        });
      }
    });
  }
  cadastrarTelefone() {
    const token = this.authService.getToken();
    if (!token) return;
    const formConfig: DialogFields[] = [
      { name: 'ddd', label: 'DDD', validators: [Validators.required] },
      { name: 'numero', label: 'Número' },
    ];

    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Cadastrar Telefone', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.userService.saveTelephone(result, token).subscribe({
          next: (result) => console.log('Telefone salvo com sucesso', result),
          error: (error) => console.error('Erro ao salvar telefone', error),
        });
      }
    });
  }
  editarTelefone(telefone: { id: number; ddd: string; numero: string }) {
    const token = this.authService.getToken();
    if (!token) return;
    const formConfig: DialogFields[] = [
      { name: 'ddd', label: 'DDD', value: telefone.ddd, validators: [Validators.required] },
      { name: 'numero', value: telefone.numero, label: 'Número' },
    ];

    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Editar Telefone', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.userService.updateTelephone(telefone.id, result, token).subscribe({
          next: (result) => console.log('Telefone editado com sucesso', result),
          error: (error) => console.error('Erro ao editar telefone', error),
        });
      }
    });
  }
  deletaUsuario(email: string) {
    if (!email) return;
    const token = this.authService.getToken();
    if (!token) return;
    this.userService.deleteUserByEmail(email, token).subscribe({
      next: (result) => {
        console.log('Usuario deletado com sucesso');
        this.router.navigate(['/']);
      },
      error: (error) => console.error('Erro ao deletar usuario', error),
    });
  }
}
