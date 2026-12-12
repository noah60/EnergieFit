import { Component, OnInit } from '@angular/core';
import { CoachService } from '../service/coach.service';
import { Coach } from '../interface/coach';

@Component({
  selector: 'app-coach',
  templateUrl: './coach.component.html',
  styleUrls: ['./coach.component.css']
})
export class CoachComponent implements OnInit {

  coachs: Coach[] = [];
  searchTerm: string = '';
  filteredCoachs: Coach[] = [];

  constructor(private coachService: CoachService) { }

  ngOnInit(): void {
    this.loadCoachs();
  }

  loadCoachs(): void {
    this.coachs = this.coachService.getCoachs();
    this.filteredCoachs = this.coachs;
  }

  onSearchChange(): void {
    if (this.searchTerm.trim() === '') {
      this.filteredCoachs = this.coachs;
    } else {
      this.filteredCoachs = this.coachService.searchCoachs(this.searchTerm);
    }
  }

}
