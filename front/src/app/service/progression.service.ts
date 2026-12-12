import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Progression } from '../interface/progression';

@Injectable({
  providedIn: 'root'
})
export class ProgressionService {
  private readonly storageKey = 'energiefit_progressions_v1';

  private initialProgressions: Progression[] = [
    { id: 1, sportifId: 1, progression: 35 },
    { id: 2, sportifId: 2, progression: 60 },
    { id: 3, sportifId: 3, progression: 75 },
    { id: 4, sportifId: 4, progression: 45 },
    { id: 5, sportifId: 5, progression: 55 }
  ];

  private progressionsSubject = new BehaviorSubject<Progression[]>(this.loadFromStorage());

  getProgressions(): Progression[] {
    return this.progressionsSubject.getValue();
  }

  getProgressionsStream(): Observable<Progression[]> {
    return this.progressionsSubject.asObservable();
  }

  getProgressionBySportifId(sportifId: number): Progression | undefined {
    return this.getProgressions().find(item => item.sportifId === sportifId);
  }

  createOrUpdateProgression(sportifId: number, progressionValue: number): Progression {
    const current = this.getProgressions();
    const existing = current.find(item => item.sportifId === sportifId);
    if (existing) {
      const updated: Progression = { ...existing, progression: progressionValue };
      this.setProgressions(current.map(item => item.sportifId === sportifId ? updated : item));
      return updated;
    }

    const next: Progression = {
      id: current.length > 0 ? Math.max(...current.map(item => item.id)) + 1 : 1,
      sportifId,
      progression: progressionValue
    };
    this.setProgressions([...current, next]);
    return next;
  }

  deleteProgressionForSportif(sportifId: number): void {
    const next = this.getProgressions().filter(item => item.sportifId !== sportifId);
    this.setProgressions(next);
  }

  private loadFromStorage(): Progression[] {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      this.saveToStorage(this.initialProgressions);
      return this.initialProgressions;
    }

    try {
      const parsed = JSON.parse(raw) as Progression[];
      if (!Array.isArray(parsed)) {
        throw new Error('Invalid progression storage format');
      }
      return parsed;
    } catch (e) {
      console.warn('Invalid progression localStorage data, resetting to defaults', e);
      this.saveToStorage(this.initialProgressions);
      return this.initialProgressions;
    }
  }

  private setProgressions(progressions: Progression[]): void {
    this.progressionsSubject.next(progressions);
    this.saveToStorage(progressions);
  }

  private saveToStorage(progressions: Progression[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(progressions));
    } catch (e) {
      console.warn('Failed to save progressions to localStorage', e);
    }
  }
}
