import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { DialogFields, ModalDialog } from '../../shared/components/modal-dialog/modal-dialog';
import { MatDialog } from '@angular/material/dialog';
import { TasksPayload, TasksService } from '../../services/tasksService';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { ConfirmModalDialog } from '../../shared/components/confirm-modal-dialog/confirm-modal-dialog';

@Component({
  selector: 'app-tasks',
  imports: [MatCardModule, MatButtonModule, MatExpansionModule, MatIcon],
  templateUrl: './tasks.html',
  styleUrl: './tasks.scss',
})
export class Tasks {
  private dialog = inject(MatDialog);
  private tasksService = inject(TasksService);
  readonly panelOpenState = signal(false);

  tasks = this.tasksService.tasks;
  hasTasks = () => (this.tasks() ?? []).length > 0;
  normalizarDataEvento(dataEvento: string) {
    const [data, tempo] = dataEvento.split(' ');

    const [dia, mes, ano] = data.split('-').map(Number);
    const [hora, minuto] = tempo.split(':').map(Number);

    const dataFormatada = new Date(ano, mes - 1, dia);

    const tempoFormatado = new Date(ano, mes - 1, dia, hora, minuto);

    return {
      dataFormatada,
      tempoFormatado,
    };
  }

  cadastrarTarefa() {
    const formConfig: DialogFields[] = [
      { name: 'nomeTarefa', label: 'Nome da tarefa' },
      { name: 'data', label: 'Data da Tarefa', type: 'date' },
      { name: 'tempo', label: 'Hora da tarefa', type: 'time' },
      { name: 'descricao', label: 'Descreva a tarefa' },
    ];
    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Adicionar tarefa', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const formatterDateTime = (n: number) => n.toString().padStart(2, '0');
        const { data, tempo, ...rest } = result;
        const ano = data.getFullYear();
        const mes = formatterDateTime(data.getMonth() + 1);
        const dia = formatterDateTime(data.getDate());

        const hora = formatterDateTime(tempo.getHours());
        const minuto = formatterDateTime(tempo.getMinutes());
        const segundo = formatterDateTime(tempo.getSeconds());
        const dataEvento = `${dia}-${mes}-${ano} ${hora}:${minuto}:${segundo}`;
        const payload = { ...rest, dataEvento };
        this.tasksService.postTask(payload).subscribe({
          next: (result) => console.log('Tarefa salva com sucesso', result),
          error: (error) => console.error('Erro ao salvar tarefa', error),
        });
      }
    });
  }

  editarTarefa(tarefa: TasksPayload) {
    const { dataFormatada, tempoFormatado } = this.normalizarDataEvento(tarefa.dataEvento);

    const formConfig: DialogFields[] = [
      { name: 'nomeTarefa', label: 'Nome da tarefa', value: tarefa.nomeTarefa },
      { name: 'data', label: 'Data da Tarefa', type: 'date', value: dataFormatada },
      { name: 'tempo', label: 'Hora da tarefa', type: 'time', value: tempoFormatado },
      { name: 'descricao', label: 'Descreva a tarefa', value: tarefa.descricao },
    ];
    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Adicionar tarefa', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const formatterDateTime = (n: number) => n.toString().padStart(2, '0');
        const { data, tempo, ...rest } = result;
        const ano = data.getFullYear();
        const mes = formatterDateTime(data.getMonth() + 1);
        const dia = formatterDateTime(data.getDate());

        const hora = formatterDateTime(tempo.getHours());
        const minuto = formatterDateTime(tempo.getMinutes());
        const segundo = formatterDateTime(tempo.getSeconds());
        const dataEvento = `${dia}-${mes}-${ano} ${hora}:${minuto}:${segundo}`;
        const payload = { ...rest, dataEvento };
        this.tasksService.editTask(tarefa.id, payload).subscribe({
          next: (result) => console.log('Tarefa salva com sucesso', result),
          error: (error) => console.error('Erro ao salvar tarefa', error),
        });
      }
    });
  }
  deletarTarefa(tarefa: string) {
    const dialogRef = this.dialog.open(ConfirmModalDialog, {
      data: {
        title: 'Confirmar exclusão de tarefa',
        message: 'Tem certeza que deseja excluir a tarefa?',
        confirmButton: 'Deletar',
        cancelButton: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.tasksService.deletarTask(tarefa).subscribe({
          next: () => console.log('Excluida com sucesso'),
          error: (error) => console.error('Erro ao deletar tarefa', error),
        });
      }
    });
  }
}
