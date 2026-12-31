import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE_URL = 'https://glowgirlsparlour.com';

/**
 * Sets the title, description, canonical URL and link preview tags from the route.
 * Routes without a description are kept out of search results.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private document = inject(DOCUMENT);
  private meta = inject(Meta);

  override updateTitle(state: RouterStateSnapshot): void {
    let route = state.root;
    while (route.firstChild) route = route.firstChild;

    const title = this.buildTitle(state) ?? 'Glow Girls Ladies Beauty Parlour';
    const description: string | undefined = route.data['description'];
    const url = `${SITE_URL}/${route.url.join('/')}`;

    this.document.title = title;
    this.meta.updateTag({ property: 'og:title', content: title });

    this.document.querySelector('link[rel="canonical"]')?.remove();
    if (!description) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      this.meta.removeTag('name="description"');
      this.meta.removeTag('property="og:description"');
      this.meta.removeTag('property="og:url"');
      return;
    }

    this.meta.removeTag('name="robots"');
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    const canonical = this.document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = url;
    this.document.head.appendChild(canonical);
  }
}
