import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CoachService } from '../service/coach.service';
import { ProgressionService } from '../service/progression.service';
import { SportifService } from '../service/sportif.service';
import { Coach } from '../interface/coach';
import { Sportif } from '../interface/sportif';
import { createAvatarDataUrl } from '../utils/avatar.util';
import { Subscription } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-creer',
  templateUrl: './creer.component.html',
  styleUrls: ['./creer.component.css']
})
export class CreerComponent implements OnInit {

  formulaire!: FormGroup;
  coachs: Coach[] = [];
  submitted = false;
  isSaving = false;
  saveError: string | null = null;
  successMessage = false;
  successMessageText = 'Votre profil a été créé avec succès. Découvrez nos recommandations dès maintenant.';
  isEditMode = false;
  sportifId: number | null = null;
  avatarFile: File | null = null;
  selectedAvatarUrl: string | null = null;
  unsplashOptions: Array<{ remote: string; preview: string }> = [];
  private formSub: Subscription | null = null;
  imageFetching = false;
  selectedRemote: string | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private coachService: CoachService,
    private sportifService: SportifService,
    private progressionService: ProgressionService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadCoachs();
    this.checkEditMode();
    this.setupUnsplashOptions();
  }

  initializeForm(): void {
    this.formulaire = this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      objectifSportif: ['', [Validators.required, Validators.minLength(5)]],
      niveau: ['', Validators.required],
      coachId: ['', Validators.required],
      commentaire: ['', Validators.minLength(10)]
    });
  }

  loadCoachs(): void {
    this.coachs = this.coachService.getCoachs();
  }

  checkEditMode(): void {
    const idParam = this.activatedRoute.snapshot.paramMap.get('id');

    if (!idParam) {
      return;
    }

    this.sportifId = Number(idParam);

    if (isNaN(this.sportifId)) {
      this.router.navigate(['/sportifs']);
      return;
    }

    const sportif = this.sportifService.getSportifById(this.sportifId);
    if (!sportif) {
      this.router.navigate(['/sportifs']);
      return;
    }

    this.isEditMode = true;
    this.successMessageText = 'Votre profil a été mis à jour avec succès.';
    this.populateForm(sportif);
  }

  populateForm(sportif: Sportif): void {
    const [prenom, ...nomParts] = sportif.nom.split(' ');
    const nom = nomParts.join(' ') || sportif.nom;

    this.formulaire.patchValue({
      nom,
      prenom,
      email: sportif.email || '',
      objectifSportif: sportif.objectif,
      niveau: sportif.niveau,
      coachId: sportif.coachId,
      commentaire: sportif.commentaire || ''
    });

    this.selectedAvatarUrl = sportif.avatarUrl || null;
  }

  get f() {
    return this.formulaire.controls;
  }

  get avatarPreviewUrl(): string {
    if (this.selectedAvatarUrl) {
      return this.selectedAvatarUrl;
    }

    const formValue = this.formulaire.value;
    const name = `${formValue.prenom || ''} ${formValue.nom || ''}`.trim();
    return this.generateAvatarUrl(name);
  }

  handleAvatarChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    this.avatarFile = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.selectedAvatarUrl = reader.result as string;
    };
    reader.readAsDataURL(this.avatarFile);
  }

  selectUnsplash(url: string): void {
    // ask backend to download and save the remote image, returning a public URL
    this.imageFetching = true;
    this.avatarFile = null;
    this.selectedRemote = url;
    this.http.post<{ url: string }>(`${environment.apiUrl}/save-image`, { url })
      .subscribe({
        next: res => {
          this.selectedAvatarUrl = res.url;
          this.imageFetching = false;
          this.selectedRemote = null;
        },
        error: () => {
          this.imageFetching = false;
          this.selectedRemote = null;
        }
      });
  }

  private setupUnsplashOptions(): void {
    // generate a few stable Unsplash seeds; update when name changes
    this.unsplashOptions = this.generateUnsplashUrls();
    this.formSub = this.formulaire.valueChanges.subscribe(() => {
      this.unsplashOptions = this.generateUnsplashUrls();
    });
  }

  private generateUnsplashUrls(count = 6): Array<{ remote: string; preview: string }> {
    const formValue = this.formulaire?.value || {};
    const name = `${formValue.prenom || ''} ${formValue.nom || ''}`.trim() || 'user';
    const base = 'https://source.unsplash.com/seed';
    const urls: Array<{ remote: string; preview: string }> = [];
    for (let i = 0; i < count; i++) {
      const seed = encodeURIComponent(`${name}-${i}`);
      const remote = `${base}/${seed}/200x200`;
      const preview = createAvatarDataUrl(`${name}-${i}`);
      urls.push({ remote, preview });
    }
    return urls;
  }

  ngOnDestroy(): void {
    this.formSub?.unsubscribe();
  }

  clearAvatarSelection(): void {
    this.avatarFile = null;
    this.selectedAvatarUrl = null;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.formulaire.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  submit(): void {
    this.submitted = true;
    this.saveError = null;

    if (this.formulaire.invalid) {
      return;
    }

    const sportifToSave: Sportif = this.buildSportifFromForm();
    this.isSaving = true;

    const operation = this.isEditMode
      ? this.sportifService.updateSportif(sportifToSave)
      : this.sportifService.addSportif(sportifToSave);

    operation.subscribe({
      next: (savedSportif) => {
        const sportifId = savedSportif.id;
        const existingProgression = this.progressionService.getProgressionBySportifId(sportifId);
        if (!existingProgression) {
          this.progressionService.createOrUpdateProgression(sportifId, 0);
        }
        this.successMessage = true;
        setTimeout(() => this.navigateAfterSave(), 1500);
      },
      error: (error) => {
        this.saveError = 'Une erreur est survenue lors de l’enregistrement. Veuillez réessayer.';
        console.error(error);
      },
      complete: () => {
        this.isSaving = false;
      }
    });
  }

  private navigateAfterSave(): void {
    this.formulaire.reset();
    this.avatarFile = null;
    this.selectedAvatarUrl = null;
    this.submitted = false;
    this.successMessage = false;
    this.router.navigate(['/sportifs']);
  }

  private buildSportifFromForm(): Sportif {
    const formValue = this.formulaire.value;
    const selectedCoach = this.coachs.find(coach => coach.id === Number(formValue.coachId));
    const name = `${formValue.prenom} ${formValue.nom}`.trim();

    return {
      id: this.isEditMode && this.sportifId ? this.sportifId : this.generateNextId(),
      nom: name,
      objectif: formValue.objectifSportif,
      niveau: formValue.niveau,
      coachId: selectedCoach ? selectedCoach.id : 0,
      email: formValue.email,
      commentaire: formValue.commentaire,
      avatarUrl: this.selectedAvatarUrl ?? this.generateAvatarUrl(name)
    };
  }

  private generateAvatarUrl(name: string): string {
    return createAvatarDataUrl(name || 'Sportif');
  }

  private generateNextId(): number {
    const sportifs = this.sportifService.getSportifs();
    return sportifs.length > 0 ? Math.max(...sportifs.map(s => s.id)) + 1 : 1;
  }
}
