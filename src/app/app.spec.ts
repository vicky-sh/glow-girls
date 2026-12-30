import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Body } from './home/body/body';
import { NOTICE_BACKUP_URL, NOTICE_SHEET_URL, parseNoticeCsv } from './notice-service';
import { openingStatus } from './opening-hours';

function flushNotice(notice: { closed: string; offer: string }) {
  TestBed.inject(HttpTestingController)
    .expectOne((req) => req.url === NOTICE_SHEET_URL)
    .flush(`closed,offer\r\n${notice.closed},${notice.offer}`);
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the brand name', async () => {
    const fixture = TestBed.createComponent(App);
    flushNotice({ closed: '', offer: '' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('header')?.textContent).toContain(
      'Glow Girls Parlour',
    );
  });
});

describe('Shop notices', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date('2026-12-24T08:00:00Z')); // Thursday, within opening hours
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClientTesting()],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('shows a banner only for texts that are filled in', async () => {
    const fixture = TestBed.createComponent(App);
    const banner = fixture.nativeElement.querySelector('app-notice-banner');
    flushNotice({ closed: '', offer: ' ' });
    await fixture.whenStable();
    expect(banner.querySelector('section')).toBeNull();

    vi.advanceTimersByTime(24 * 60 * 60 * 1000);
    flushNotice({ closed: 'Closed for Holi', offer: '' });
    await fixture.whenStable();
    expect(banner.querySelectorAll('section').length).toBe(1);
    expect(banner.textContent).toContain('Closed for Holi');
  });

  it('turns the open tag to closed when there is a closed notice', async () => {
    const fixture = TestBed.createComponent(Body);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Open now');
    flushNotice({ closed: 'Closed for Holi', offer: '' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Closed now');
    expect(fixture.nativeElement.textContent).not.toContain('Open now');
  });
});

describe('Notice sheet', () => {
  it('reads texts with commas, quotes and line breaks', () => {
    expect(parseNoticeCsv('Closed, Offer\r\n"Closed today, sorry!","The ""glow"" deal\n20% off"')).toEqual({
      closed: 'Closed today, sorry!',
      offer: 'The "glow" deal\n20% off',
    });
  });

  it('treats cleared cells as no notice', () => {
    const empty = { closed: '', offer: '' };
    expect(parseNoticeCsv('closed,offer')).toEqual(empty);
    expect(parseNoticeCsv('closed,offer\r\n,')).toEqual(empty);
    expect(parseNoticeCsv('closed,offer\r\n,Deal')).toEqual({ closed: '', offer: 'Deal' });
  });

  it('uses the backup file when the sheet fails or is not the expected table', async () => {
    for (const status of [200, 500]) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideRouter([]), provideHttpClientTesting()],
      });
      const fixture = TestBed.createComponent(App);
      const http = TestBed.inject(HttpTestingController);
      http
        .expectOne((req) => req.url === NOTICE_SHEET_URL)
        .flush('<html></html>', { status, statusText: 'x' });
      http
        .expectOne((req) => req.url === NOTICE_BACKUP_URL)
        .flush({ closed: '', offer: 'Backup deal' });
      await fixture.whenStable();
      expect(fixture.nativeElement.textContent).toContain('Backup deal');
    }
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
