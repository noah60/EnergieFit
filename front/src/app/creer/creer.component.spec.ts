import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CreerComponent } from './creer.component';
import { CoachService } from '../service/coach.service';
import { SportifService } from '../service/sportif.service';

describe('CreerComponent', () => {
  let component: CreerComponent;
  let fixture: ComponentFixture<CreerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreerComponent],
      imports: [ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule],
      providers: [CoachService, SportifService]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CreerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.formulaire).toBeDefined();
    expect(component.formulaire.get('nom')?.value).toBe('');
  });

  it('should load coachs on init', () => {
    expect(component.coachs.length).toBeGreaterThan(0);
  });
});
