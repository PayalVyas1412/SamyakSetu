import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Adminconfiguration } from './adminconfiguration';

describe('Adminconfiguration', () => {
  let component: Adminconfiguration;
  let fixture: ComponentFixture<Adminconfiguration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Adminconfiguration],
    }).compileComponents();

    fixture = TestBed.createComponent(Adminconfiguration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
