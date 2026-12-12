import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SportifService } from './sportif.service';
import { Sportif } from '../interface/sportif';
import { environment } from '../../environments/environment';

describe('SportifService', () => {
  let service: SportifService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    // Ensure a clean localStorage before each test
    localStorage.removeItem('energiefit_sportifs_v1');
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SportifService]
    });
    service = TestBed.inject(SportifService);
    httpTestingController = TestBed.inject(HttpTestingController);

    const req = httpTestingController.expectOne(`${environment.apiUrl}/api/sportifs`);
    req.flush(service.getSportifs());
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a new sportif to the list', () => {
    const initialCount = service.getSportifs().length;
    const newSportif: Sportif = {
      id: initialCount + 1,
      nom: 'Alex Dupont',
      objectif: 'Améliorer la mobilité',
      niveau: 'Débutant',
      coachId: 2
    };

    service.addSportif(newSportif).subscribe();
    const req = httpTestingController.expectOne(`${environment.apiUrl}/api/sportifs`);
    req.flush({ ...newSportif, id: newSportif.id });

    const currentSportifs = service.getSportifs();

    expect(currentSportifs.length).toBe(initialCount + 1);
    expect(currentSportifs[currentSportifs.length - 1]?.nom).toBe('Alex Dupont');
  });

  it('should update an existing sportif', () => {
    const sportifs = service.getSportifs();
    const target = { ...sportifs[0], objectif: 'Nouvel objectif' } as Sportif;
    service.updateSportif(target).subscribe();
    const req = httpTestingController.expectOne(`${environment.apiUrl}/api/sportifs/${target.id}`);
    req.flush(target);

    const updated = service.getSportifById(target.id);
    expect(updated?.objectif).toBe('Nouvel objectif');
  });

  it('should delete a sportif by id', () => {
    const initial = service.getSportifs();
    const idToDelete = initial[0].id;
    service.deleteSportif(idToDelete).subscribe();
    const req = httpTestingController.expectOne(`${environment.apiUrl}/api/sportifs/${idToDelete}`);
    req.flush(null);

    const after = service.getSportifs();
    expect(after.find(s => s.id === idToDelete)).toBeUndefined();
  });

  it('should persist to localStorage', () => {
    const newSportif: Sportif = {
      id: 999,
      nom: 'Persist Test',
      objectif: 'Test storage',
      niveau: 'Débutant',
      coachId: 2
    };
    service.addSportif(newSportif).subscribe();
    const postReq = httpTestingController.expectOne(`${environment.apiUrl}/api/sportifs`);
    postReq.flush({ ...newSportif, id: newSportif.id });

    const stored = JSON.parse(localStorage.getItem('energiefit_sportifs_v1') || '[]') as Sportif[];
    const found = stored.find(s => s.id === 999);
    expect(found).toBeTruthy();
    expect(found?.nom).toBe('Persist Test');
  });
});