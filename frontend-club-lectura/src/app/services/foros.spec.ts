import { TestBed } from '@angular/core/testing';

import { Foros } from './foros';

describe('Foros', () => {
  let service: Foros;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Foros);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
