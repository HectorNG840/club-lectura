import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForosGlobales } from './foros-globales';

describe('ForosGlobales', () => {
  let component: ForosGlobales;
  let fixture: ComponentFixture<ForosGlobales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForosGlobales],
    }).compileComponents();

    fixture = TestBed.createComponent(ForosGlobales);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
