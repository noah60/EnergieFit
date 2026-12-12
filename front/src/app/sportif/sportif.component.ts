import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { CoachService } from '../service/coach.service';
import { ProgressionService } from '../service/progression.service';
import { SportifService } from '../service/sportif.service';
import { Sportif } from '../interface/sportif';

@Component({
  selector: 'app-sportif',
  templateUrl: './sportif.component.html',
  styleUrls: ['./sportif.component.css']
})
export class SportifComponent implements OnInit, OnDestroy {

  sportifs: Sportif[] = [];
  searchTerm: string = '';
  levelFilter: string = '';
  coachFilter: string = '';
  levels: string[] = ['Débutant', 'Intermédiaire', 'Avancé'];
  coachOptions: string[] = [];
  filteredSportifs: Sportif[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  private sportifSubscription?: Subscription;
  private loadingSubscription?: Subscription;
  private errorSubscription?: Subscription;
  private progressionSubscription?: Subscription;
  sportifToDeleteId: number | null = null;

  // Pagination & sorting
  page = 1;
  pageSize = 5;
  pageSizes = [5, 10, 20];
  sortField: 'nom' | 'progression' = 'nom';
  sortDir: 1 | -1 = 1;

  constructor(
    private sportifService: SportifService,
    private coachService: CoachService,
    private progressionService: ProgressionService
  ) { }

  ngOnInit(): void {
    this.sportifSubscription = this.sportifService.getSportifsStream().subscribe(sportifs => {
      this.sportifs = sportifs;
      this.coachOptions = this.coachService.getCoachs().map(coach => coach.nom);
      this.applyFilters();
    });

    this.loadingSubscription = this.sportifService.loading$.subscribe(value => {
      this.isLoading = value;
    });

    this.errorSubscription = this.sportifService.error$.subscribe(value => {
      this.errorMessage = value;
    });

    this.progressionSubscription = this.progressionService.getProgressionsStream().subscribe(() => {
      this.applyFilters();
    });
  }

  ngOnDestroy(): void {
    this.sportifSubscription?.unsubscribe();
    this.loadingSubscription?.unsubscribe();
    this.errorSubscription?.unsubscribe();
    this.progressionSubscription?.unsubscribe();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  promptDelete(id: number): void {
    this.sportifToDeleteId = id;
  }

  cancelDelete(): void {
    this.sportifToDeleteId = null;
  }

  confirmDelete(): void {
    if (this.sportifToDeleteId != null) {
      this.sportifService.deleteSportif(this.sportifToDeleteId).subscribe(() => {
        this.sportifToDeleteId = null;
      });
    }
  }

  refreshSportifs(): void {
    this.sportifService.refreshSportifs();
  }

  // Close confirmation on ESC
  @HostListener('document:keydown.escape', ['$event'])
  handleEscape(_: any) {
    this.cancelDelete();
  }

  // Sorting / pagination helpers
  displayedSportifs(): Sportif[] {
    const list = [...this.filteredSportifs];
    list.sort((a, b) => {
      let av: any;
      let bv: any;

      if (this.sortField === 'progression') {
        av = this.getProgression(a.id);
        bv = this.getProgression(b.id);
      } else {
        av = (a as any)[this.sortField] ?? '';
        bv = (b as any)[this.sortField] ?? '';
      }

      if (av < bv) return -1 * this.sortDir;
      if (av > bv) return 1 * this.sortDir;
      return 0;
    });

    const start = (this.page - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredSportifs.length / this.pageSize));
  }

  private applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredSportifs = this.sportifs.filter(sportif => {
      const coachName = this.getCoachName(sportif.coachId).toLowerCase();
      const matchesTerm = !term ||
        sportif.nom.toLowerCase().includes(term) ||
        sportif.objectif.toLowerCase().includes(term) ||
        coachName.includes(term);

      const matchesLevel = !this.levelFilter || sportif.niveau === this.levelFilter;
      const matchesCoach = !this.coachFilter || coachName === this.coachFilter;

      return matchesTerm && matchesLevel && matchesCoach;
    });
    this.page = 1;
  }

  getCoachName(coachId: number): string {
    return this.coachService.getCoachById(coachId)?.nom || 'Inconnu';
  }

  getProgression(sportifId: number): number {
    return this.progressionService.getProgressionBySportifId(sportifId)?.progression ?? 0;
  }

  changePage(p: number): void {
    if (p < 1) p = 1;
    if (p > this.totalPages()) p = this.totalPages();
    this.page = p;
  }

  changePageSize(size: number): void {
    this.pageSize = size;
    this.page = 1;
  }

  toggleSort(field: 'nom' | 'progression'): void {
    if (this.sortField === field) {
      this.sortDir = (this.sortDir === 1 ? -1 : 1) as 1 | -1;
    } else {
      this.sortField = field;
      this.sortDir = 1;
    }
  }

}
