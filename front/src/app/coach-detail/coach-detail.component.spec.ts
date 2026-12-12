import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { CoachDetailComponent } from './coach-detail.component';
import { CoachService } from '../service/coach.service';
import { AvatarPipe } from '../pipes/avatar.pipe';

describe('CoachDetailComponent', () => {
  let component: CoachDetailComponent;
  let fixture: ComponentFixture<CoachDetailComponent>;
  let router: Router;

  beforeEach(async () => {
    const activatedRouteMock = {
      snapshot: {
        paramMap: {
          get: (key: string) => key === 'id' ? '1' : null
        }
      }
    };

    await TestBed.configureTestingModule({
      declarations: [CoachDetailComponent, AvatarPipe],
      imports: [FormsModule, RouterTestingModule],
      providers: [
        CoachService,
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CoachDetailComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load coach on init', () => {
    expect(component.coach).toBeDefined();
    expect(component.coachId).toBe(1);
  });
});
