import { HttpClient } from '@angular/common/http';
import { Injectable, Optional } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { Sportif } from '../interface/sportif';
import { CoachService } from './coach.service';
import { createAvatarDataUrl } from '../utils/avatar.util';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SportifService {

  private initialSportifs: Sportif[] = [
    {
      id: 1,
      nom: 'Olivier Bernard',
      objectif: 'Perte de poids',
      niveau: 'Débutant',
      coachId: 2,
      avatarUrl: createAvatarDataUrl('Olivier Bernard')
    },
    {
      id: 2,
      nom: 'Marie Claude',
      objectif: 'Gain musculaire',
      niveau: 'Intermédiaire',
      coachId: 1,
      avatarUrl: createAvatarDataUrl('Marie Claude')
    },
    {
      id: 3,
      nom: 'Jean Tremblay',
      objectif: 'Préparation marathon',
      niveau: 'Avancé',
      coachId: 2,
      avatarUrl: createAvatarDataUrl('Jean Tremblay')
    },
    {
      id: 4,
      nom: 'Caroline Mercier',
      objectif: 'Bien-être général',
      niveau: 'Débutant',
      coachId: 4,
      avatarUrl: createAvatarDataUrl('Caroline Mercier')
    },
    {
      id: 5,
      nom: 'Thomas Girard',
      objectif: 'Préparation MMA',
      niveau: 'Intermédiaire',
      coachId: 5,
      avatarUrl: createAvatarDataUrl('Thomas Girard')
    }
  ];

  private sportifsSubject: BehaviorSubject<Sportif[]>;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);
  private storageKey = 'energiefit_sportifs_v1';
  private apiUrl = `${environment.apiUrl}/api/sportifs`;

  loading$ = this.loadingSubject.asObservable();
  error$ = this.errorSubject.asObservable();

  constructor(
    private coachService: CoachService,
    @Optional() private http?: HttpClient
  ) {
    this.sportifsSubject = new BehaviorSubject<Sportif[]>(this.loadFromStorage());
    if (this.http) {
      this.fetchFromServer();
    }
  }

  getSportifs(): Sportif[] {
    return this.sportifsSubject.getValue();
  }

  getSportifsStream(): Observable<Sportif[]> {
    return this.sportifsSubject.asObservable();
  }

  refreshSportifs(): void {
    if (this.http) {
      this.fetchFromServer();
    }
  }

  clearError(): void {
    this.errorSubject.next(null);
  }

  getSportifById(id: number): Sportif | undefined {
    return this.getSportifs().find(sportif => sportif.id === id);
  }

  searchSportifs(term: string): Sportif[] {
    const sportifs = this.getSportifs();
    if (!term) {
      return sportifs;
    }
    return sportifs.filter(sportif =>
      sportif.nom.toLowerCase().includes(term.toLowerCase()) ||
      sportif.objectif.toLowerCase().includes(term.toLowerCase())
    );
  }

  addSportif(sportif: Sportif): Observable<Sportif> {
    const payload = { ...sportif } as Partial<Sportif>;
    delete payload.id;

    if (!this.http) {
      const next = [...this.getSportifs(), sportif];
      this.setSportifs(next);
      return of(sportif);
    }

    this.loadingSubject.next(true);
    this.clearError();

    return this.http.post<Sportif>(this.apiUrl, payload)
      .pipe(
        tap(created => {
          const next = [...this.getSportifs(), created];
          this.setSportifs(next);
        }),
        catchError(error => {
          const message = 'Le backend est indisponible, le profil sera enregistré localement.';
          this.errorSubject.next(message);
          console.warn(message, error);
          const next = [...this.getSportifs(), sportif];
          this.setSportifs(next);
          return of(sportif);
        }),
        finalize(() => this.loadingSubject.next(false))
      );
  }

  updateSportif(sportif: Sportif): Observable<Sportif> {
    if (!this.http) {
      const next = this.getSportifs().map(existing => existing.id === sportif.id ? sportif : existing);
      this.setSportifs(next);
      return of(sportif);
    }

    this.loadingSubject.next(true);
    this.clearError();

    return this.http.put<Sportif>(`${this.apiUrl}/${sportif.id}`, sportif)
      .pipe(
        tap(updated => {
          const next = this.getSportifs().map(existing => existing.id === updated.id ? updated : existing);
          this.setSportifs(next);
        }),
        catchError(error => {
          const message = 'Le backend est indisponible, la mise à jour sera enregistrée localement.';
          this.errorSubject.next(message);
          console.warn(message, error);
          const next = this.getSportifs().map(existing => existing.id === sportif.id ? sportif : existing);
          this.setSportifs(next);
          return of(sportif);
        }),
        finalize(() => this.loadingSubject.next(false))
      );
  }

  deleteSportif(id: number): Observable<void> {
    if (!this.http) {
      const next = this.getSportifs().filter(s => s.id !== id);
      this.setSportifs(next);
      return of(void 0);
    }

    this.loadingSubject.next(true);
    this.clearError();

    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        tap(() => {
          const next = this.getSportifs().filter(s => s.id !== id);
          this.setSportifs(next);
        }),
        catchError(error => {
          const message = 'Le backend est indisponible, la suppression sera effectuée localement.';
          this.errorSubject.next(message);
          console.warn(message, error);
          const next = this.getSportifs().filter(s => s.id !== id);
          this.setSportifs(next);
          return of(void 0);
        }),
        finalize(() => this.loadingSubject.next(false))
      );
  }

  private fetchFromServer(): void {
    if (!this.http) {
      this.errorSubject.next('Le backend HTTP n’est pas disponible pour la récupération des sportifs.');
      return;
    }

    this.loadingSubject.next(true);
    this.clearError();

    this.http.get<Sportif[]>(this.apiUrl)
      .pipe(
        tap(sportifs => this.setSportifs(this.normalizeSportifs(sportifs))),
        catchError(error => {
          const message = 'Impossible de charger les sportifs depuis le serveur. Utilisation de l’état local.';
          this.errorSubject.next(message);
          console.warn(message, error);
          return of(this.getSportifs());
        }),
        finalize(() => this.loadingSubject.next(false))
      )
      .subscribe();
  }

  private normalizeSportifs(sportifs: Sportif[]): Sportif[] {
    return sportifs.map(item => this.cleanSportif(item as any));
  }

  private loadFromStorage(): Sportif[] {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      this.saveToStorage(this.initialSportifs);
      return this.initialSportifs;
    }

    try {
      const parsed = JSON.parse(raw) as any[];
      if (!Array.isArray(parsed)) {
        throw new Error('Invalid storage format');
      }

      const sportifs = parsed.map(item => this.cleanSportif(item));
      this.saveToStorage(sportifs);
      return sportifs;
    } catch (e) {
      console.warn('Invalid localStorage data, resetting to defaults', e);
      this.saveToStorage(this.initialSportifs);
      return this.initialSportifs;
    }
  }

  private cleanSportif(item: any): Sportif {
    const cleaned: any = {
      id: Number(item.id) || 0,
      nom: item.nom || '',
      objectif: item.objectif || '',
      niveau: item.niveau || '',
      coachId: 0,
      email: item.email || undefined,
      commentaire: item.commentaire || undefined,
      avatarUrl: item.avatarUrl || undefined
    };

    if (typeof item.coachId !== 'undefined') {
      cleaned.coachId = Number(item.coachId) || 0;
    } else if (typeof item.coachAssocie !== 'undefined') {
      const coach = this.coachService.getCoachByName(item.coachAssocie);
      cleaned.coachId = coach ? coach.id : 0;
    }

    return cleaned as Sportif;
  }

  private setSportifs(sportifs: Sportif[]): void {
    this.sportifsSubject.next(sportifs);
    this.saveToStorage(sportifs);
  }

  private saveToStorage(sportifs: Sportif[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(sportifs));
    } catch (e) {
      console.warn('Failed to save sportifs to localStorage', e);
    }
  }
}
