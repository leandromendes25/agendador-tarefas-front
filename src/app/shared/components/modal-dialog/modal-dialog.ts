import { Component, inject, model, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';

export interface DialogFields {
  name: string;
  label: string;
  value?: string | number;
  type?: string;
  button?: {
    icon: string;
    callback: (value: string, dialogRef: MatDialogRef<ModalDialog>) => void;
  };
  validators?: any[];
}

interface DialogData {
  title: string;
  formConfig: DialogFields[];
}
@Component({
  selector: 'app-modal-dialog',
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogContent,
    MatDialogActions,
    MatDialogTitle,
    ReactiveFormsModule,
    MatIcon,
  ],
  templateUrl: './modal-dialog.html',
  styleUrl: './modal-dialog.scss',
})
export class ModalDialog {
  readonly formBuilder = inject(FormBuilder);
  readonly dialogRef = inject(MatDialogRef<ModalDialog>);
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);
  fields: DialogFields[] = this.data.formConfig;

  private buildControls(): Record<string, any> {
    const controls: Record<string, any> = {};
    this.fields.forEach((field: any) => {
      controls[field.name] = [field.value ?? '', field.validators || []];
    });
    return controls;
  }

  //buildControls vai construir os campos passados
  form: FormGroup = this.formBuilder.group(this.buildControls());
  onSave(): void {
    this.dialogRef.close(this.form.value);
  }
  onCancel(): void {
    this.dialogRef.close();
  }
}
