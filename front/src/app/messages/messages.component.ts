import { Component, OnInit } from '@angular/core';
import { MessageService, Message } from '../service/message.service';
import { AuthService } from '../service/auth.service';
import { ActivatedRoute } from '@angular/router';
import { SportifService } from '../service/sportif.service';
import { Sportif } from '../interface/sportif';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit {
  coachId!: number;
  sportifId!: number;
  messages: Message[] = [];
  newText = '';
  sportifs: Sportif[] = [];
  isSending = false;
  showSent = false;

  constructor(
    private msgService: MessageService,
    private auth: AuthService,
    private route: ActivatedRoute
    , private sportifService: SportifService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.coachId = params['coachId'] ? Number(params['coachId']) : 0;
      this.sportifId = params['sportifId'] ? Number(params['sportifId']) : 0;
      if (this.coachId && this.sportifId) this.loadMessages();
    });
    // load sportifs list for dropdown
    this.sportifService.getSportifsStream().subscribe(list => this.sportifs = list || []);
  }

  loadMessages() {
    if (!this.coachId || !this.sportifId) return;
    this.msgService.getConversation(this.coachId, this.sportifId).subscribe(m => this.messages = m || []);
  }

  send() {
    if (!this.newText.trim()) return;
    const role = this.auth.getRole();
    const senderId = role === 'coach' ? this.coachId : this.sportifId;
    const receiverId = role === 'coach' ? this.sportifId : this.coachId;
    this.isSending = true;
    this.msgService.sendMessage({ senderId, receiverId, content: this.newText.trim() }).subscribe(() => {
      this.newText = '';
      this.loadMessages();
      this.showSent = true;
      setTimeout(() => this.showSent = false, 3000);
    }).add(() => this.isSending = false);
  }
}
