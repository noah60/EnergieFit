import { Component, OnInit } from '@angular/core';
import { CoachService } from '../service/coach.service';
import { DemandeAccompagnement } from '../interface/demande-accompagnement';

@Component({
  selector: 'app-coach-demandes',
  templateUrl: './coach-demandes.component.html',
  styleUrls: ['./coach-demandes.component.css']
})
export class CoachDemandesComponent implements OnInit {
  demandes: DemandeAccompagnement[] = [];

  constructor(private coachService: CoachService) {}

  ngOnInit(): void {
    this.demandes = this.coachService.getDemandesAccompagnement();
  }

  getCoachName(coachId: number): string {
    return this.coachService.getCoachById(coachId)?.nom || 'Non défini';
  }

  accepter(demande: DemandeAccompagnement): void {
    this.coachService.accepterDemande(demande.id!);
    this.demandes = this.coachService.getDemandesAccompagnement();
  }

  refuser(demande: DemandeAccompagnement): void {
    this.coachService.refuserDemande(demande.id!);
    this.demandes = this.coachService.getDemandesAccompagnement();
  }
}
