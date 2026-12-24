import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { openingStatus } from './opening-hours';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the brand name', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('header')?.textContent).toContain(
      'Glow Girls Parlour',
    );
  });
});

describe('openingStatus', () => {
  // Kolkata is UTC+5:30
  it('is open from 10 am and closed from 8 pm', () => {
    expect(openingStatus(new Date('2026-12-24T04:29:00Z')).isOpen).toBe(false);
    expect(openingStatus(new Date('2026-12-24T04:30:00Z')).isOpen).toBe(true);
    expect(openingStatus(new Date('2026-12-24T14:29:00Z')).isOpen).toBe(true);
    expect(openingStatus(new Date('2026-12-24T14:30:00Z')).isOpen).toBe(false);
  });

  it('is closed all Tuesday, using the Kolkata day', () => {
    expect(openingStatus(new Date('2026-12-22T08:00:00Z'))).toEqual({
      today: 'Tuesday',
      isOpen: false,
    });
    expect(openingStatus(new Date('2026-12-21T19:00:00Z')).today).toBe('Tuesday');
  });
});
