import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrearClub } from './crear-club';

describe('CrearClub', () => {
  let component: CrearClub;
  let fixture: ComponentFixture<CrearClub>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrearClub],
    }).compileComponents();

    fixture = TestBed.createComponent(CrearClub);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
