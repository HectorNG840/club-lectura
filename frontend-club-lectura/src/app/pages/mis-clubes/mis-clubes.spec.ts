import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisClubes } from './mis-clubes';

describe('MisClubes', () => {
  let component: MisClubes;
  let fixture: ComponentFixture<MisClubes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisClubes],
    }).compileComponents();

    fixture = TestBed.createComponent(MisClubes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
