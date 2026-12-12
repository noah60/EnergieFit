import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SportifService } from '../service/sportif.service';
import { CoachService } from '../service/coach.service';
import { ProgressionService } from '../service/progression.service';
import { Sportif } from '../interface/sportif';

@Component({
  selector: 'app-sportif-detail',
  templateUrl: './sportif-detail.component.html',
  styleUrls: ['./sportif-detail.component.css']
})
export class SportifDetailComponent implements OnInit {

  sportif: Sportif | undefined;
  coachName: string = '';
  sportifId: number | null = null;

  constructor(
    private sportifService: SportifService,
    private coachService: CoachService,
    private progressionService: ProgressionService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.sportifId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.sportif = this.sportifService.getSportifById(this.sportifId);
    
    if (!this.sportif) {
      this.router.navigate(['/sportifs']);
      return;
    }

    this.coachName = this.getCoachName(this.sportif.coachId);
  }

  goBack(): void {
    this.router.navigate(['/sportifs']);
  }

  getCoachName(coachId: number): string {
    return this.coachService.getCoachById(coachId)?.nom || 'Inconnu';
  }

  getProgression(): number {
    return this.progressionService.getProgressionBySportifId(this.sportifId ?? 0)?.progression ?? 0;
  }

  deleteSportif(): void {
    if (!this.sportifId) {
      return;
    }

    const confirmed = confirm('Voulez-vous supprimer définitivement ce profil sportif ?');
    if (confirmed) {
      this.sportifService.deleteSportif(this.sportifId).subscribe(() => {
        this.router.navigate(['/sportifs']);
      });
    }
  }

}
