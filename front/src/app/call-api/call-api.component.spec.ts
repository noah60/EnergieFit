import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CallApiComponent } from './call-api.component';
import { UserService } from '../service/user.service';

describe('CallApiComponent', () => {
  let component: CallApiComponent;
  let fixture: ComponentFixture<CallApiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CallApiComponent],
      imports: [HttpClientTestingModule],
      providers: [UserService]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CallApiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
