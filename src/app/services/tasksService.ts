import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Auth } from './auth';
import { Observable, tap } from 'rxjs';

export interface TasksPayload {
  id?: string;
  nomeTarefa: string;
  descricao: string;
  dataEvento: string;
}

interface TasksResponse {
  id: string;
  nomeTarefa: string;
  descricao: string;
  dataCriacao: string;
  dataEvento: string;
  emailUsuario: string;
  dataAlteracao: string;
  statusNotificacaoEnum: 'PENDENTE' | 'NOTIFICADO' | 'CANCELADO';
}

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private apiUrl = 'http://localhost:8083';
  private _tasks = signal<TasksResponse[] | null>(null);
  readonly tasks = this._tasks.asReadonly();
  constructor(
    private Http: HttpClient,
    private authService: Auth,
  ) {
    //sempre que inicializar a aplicação, quero que chame o loadTasks
    this.loadTasks();
  }
  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({ Authorization: `${token}` });
  }
  //load pq toda vez q inicializar a aplicação, quero que chame ela
  //fica em network pq é uma requisição que vai para o backend, e o backend vai me retornar a lista de tarefas
  loadTasks(): void {
    this.Http.get<TasksResponse[]>(`${this.apiUrl}/tarefas`, {
      headers: this.getHeaders(),
    }).subscribe({
      next: (tasks) => {
        this._tasks.set(tasks);
      },
      error: (error) => {
        this._tasks.set(error);
      },
    });
  }
  //adicionamos o pipe para assim que a requisição for feita, atualizar o signal com a nova lista de tarefas
  postTask(body: TasksPayload): Observable<TasksResponse[]> {
    return this.Http.post<TasksResponse[]>(`${this.apiUrl}/tarefas`, body, {
      headers: this.getHeaders(),
    }).pipe(tap(() => this.loadTasks()));
  }
  editTask(id: string | undefined, body: TasksPayload): Observable<TasksResponse> {
    return this.Http.put<TasksResponse>(`${this.apiUrl}/tarefas?id=${id}`, body, {
      headers: this.getHeaders(),
    }).pipe(tap(() => this.loadTasks()));
  }
  deletarTask(id: string): Observable<TasksResponse> {
    return this.Http.delete<TasksResponse>(`${this.apiUrl}/tarefas?id=${id}`, {
      headers: this.getHeaders(),
    }).pipe(tap(() => this.loadTasks()));
  }
}
