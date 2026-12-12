import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CoachService } from '../service/coach.service';
import { Coach } from '../interface/coach';

@Component({
  selector: 'app-coach-detail',
  templateUrl: './coach-detail.component.html',
  styleUrls: ['./coach-detail.component.css']
})
export class CoachDetailComponent implements OnInit {

  coach: Coach | undefined;
  coachId: number | null = null;
  sportifIdForMessage: number | null = null;

  constructor(
    private coachService: CoachService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.coachId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.coach = this.coachService.getCoachById(this.coachId);
    
    if (!this.coach) {
      this.router.navigate(['/coachs']);
    }
  }

  goBack(): void {
    this.router.navigate(['/coachs']);
  }

}
