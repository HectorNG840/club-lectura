import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginaInfo } from './pagina-info';

describe('PaginaInfo', () => {
  let component: PaginaInfo;
  let fixture: ComponentFixture<PaginaInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaInfo],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginaInfo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
