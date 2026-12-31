import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, interval, map, Observable, startWith, switchMap, timeout } from 'rxjs';

/** Google Sheet published as CSV: "closed" and "offer" in the first row, the texts below. */
export const NOTICE_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vSWGIkwUqZ8D_i87CakS2r35Zwgrz1u50cRoE0D1HQZsA2JwbOCU-5dNSybNIEbZgkEYyYmcsOXFJUR/pub?gid=0&single=true&output=csv';
/** Used only when the sheet cannot be read. */
export const NOTICE_BACKUP_URL = 'notice.json';

const REFRESH_MS = 24 * 60 * 60 * 1000;
const SHEET_TIMEOUT_MS = 8000;

interface Notice {
  closed?: string;
  offer?: string;
}

/** Shop notices for the banner. An empty text means there is nothing to show. */
@Injectable({
  providedIn: 'root',
})
export class NoticeService {
  private httpClient = inject(HttpClient);
  private _closed = signal('');
  private _offer = signal('');

  public closed = this._closed.asReadonly();
  public offer = this._offer.asReadonly();

  constructor() {
    // Notices change without a rebuild, so they must not end up in the prerendered HTML
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    // Loads on every visit, then every 24 hours for pages left open
    interval(REFRESH_MS)
      .pipe(
        startWith(0),
        switchMap(() => this.loadNotice()),
        takeUntilDestroyed(),
      )
      .subscribe((notice) => {
        this._closed.set(notice?.closed?.trim() ?? '');
        this._offer.set(notice?.offer?.trim() ?? '');
      });
  }

  private loadNotice(): Observable<Notice> {
    // The timestamp stops browsers from serving an old copy
    const params = { t: Date.now() };
    return this.httpClient.get(NOTICE_SHEET_URL, { params, responseType: 'text' }).pipe(
      timeout(SHEET_TIMEOUT_MS),
      map(parseNoticeCsv),
      catchError((error) => {
        console.warn('Notice sheet unavailable, using the backup file:', error);
        return this.httpClient.get<Notice>(NOTICE_BACKUP_URL, { params });
      }),
      catchError((error) => {
        console.error('Error fetching notice:', error);
        return EMPTY;
      }),
    );
  }
}

/** Takes the first filled-in cell under each heading. Throws if a heading is missing. */
export function parseNoticeCsv(csv: string): Notice {
  const [header, ...rows] = parseCsv(csv);
  const names = header.map((name) => name.trim().toLowerCase());
  const textUnder = (name: string) => {
    const column = names.indexOf(name);
    if (column < 0) throw new Error(`Column "${name}" not found in the notice sheet`);
    return rows.map((row) => row[column]?.trim()).find(Boolean) ?? '';
  };
  return { closed: textUnder('closed'), offer: textUnder('offer') };
}

/** Cells containing commas, quotes or line breaks are quoted, with inner quotes doubled. */
function parseCsv(csv: string): string[][] {
  const rows: string[][] = [[]];
  for (const [, quoted, plain, end] of csv.matchAll(/(?:"((?:[^"]|"")*)"|([^,\r\n]*))(,|\r?\n|$)/g)) {
    rows[rows.length - 1].push(quoted?.replaceAll('""', '"') ?? plain);
    if (end !== ',') rows.push([]);
  }
  return rows;
}
