import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectorioClubes } from './directorio-clubes';

describe('DirectorioClubes', () => {
  let component: DirectorioClubes;
  let fixture: ComponentFixture<DirectorioClubes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DirectorioClubes],
    }).compileComponents();

    fixture = TestBed.createComponent(DirectorioClubes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
