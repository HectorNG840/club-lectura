import { TestBed } from '@angular/core/testing';

import { Clubes } from './clubes';

describe('Clubes', () => {
  let service: Clubes;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Clubes);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
