import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Message {
  id?: number;
  senderId: number;
  receiverId: number;
  content: string;
  createdAt?: string;
  isRead?: number;
}

@Injectable({ providedIn: 'root' })
export class MessageService {
  private base = `${environment.apiUrl}/api/messages`;
  constructor(private http: HttpClient) {}

  getConversation(coachId: number, sportifId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.base}?coachId=${coachId}&sportifId=${sportifId}`);
  }

  sendMessage(msg: Partial<Message>) {
    return this.http.post<Message>(this.base, msg);
  }

  markRead(id: number) {
    return this.http.put<Message>(`${this.base}/${id}/read`, {});
  }
}
