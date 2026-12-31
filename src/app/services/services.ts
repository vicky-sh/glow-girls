import {
  afterRenderEffect,
  Component,
  ElementRef,
  HostListener,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { ServiceRow } from './service-row/service-row';
import { ActivatedRoute, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ServiceCategory } from './models/service-models';
import { LayoutStateService } from '../layout-state-service';
import { take } from 'rxjs';
import { AnalyticsService } from '../analytics-service';
import { Reveal } from '../reveal.directive';

@Component({
  selector: 'app-services',
  imports: [ServiceRow, Reveal],
  templateUrl: './services.html',
  styleUrl: './services.css',
})
export class Services implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  private httpClient = inject(HttpClient);
  public selectedSection = signal<string>('threading');
  private sectionIds = ['threading', 'hair-cutting', 'bleaching', 'facials', 'waxing', 'nail-care'];
  public serviceCategories = signal<ServiceCategory[]>([]);
  public layout = inject(LayoutStateService);
  public menuOpen = this.layout.menuOpen;
  public trackingService = inject(AnalyticsService);
  private fragmentToScroll: string | null = null;
  private tabs = viewChild.required<ElementRef<HTMLElement>>('tabs');
  public images: Record<string, string> = {
    threading: 'img/thread.jpg',
    'hair-cutting': 'hair-cutting.jpg',
    bleaching: 'img/bleach.jpg',
    facials: 'img/facial.jpg',
    waxing: 'img/waxing.jpg',
    'nail-care': 'img/manicure.jpg',
  };

  constructor() {
    // On narrow screens keep the active tab in view as the page scrolls
    afterRenderEffect(() => {
      const section = this.selectedSection();
      const nav = this.tabs().nativeElement;
      const tab = nav.querySelector<HTMLElement>(`[data-tab="${section}"]`);
      if (!tab || nav.scrollWidth <= nav.clientWidth) return;
      const left = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
      nav.scrollTo({ left, behavior: this.scrollBehavior() });
    });
  }

  private scrollBehavior(): ScrollBehavior {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  ngOnInit(): void {
    this.trackingService.servicesViewed();

    // capture fragment once
    this.route.fragment.pipe(take(1)).subscribe((fragment) => {
      this.fragmentToScroll = fragment;
    });

    // load data
    this.httpClient.get<any[]>('services.json').subscribe({
      next: (data) => {
        this.serviceCategories.set(data);

        // scroll after DOM is updated
        if (this.isBrowser && this.fragmentToScroll) {
          setTimeout(() => {
            document
              .getElementById(this.fragmentToScroll!)
              ?.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' });
          }, 50);
        }
      },
      error: (error) => console.error('Error fetching services:', error),
    });
  }

  public navigateToSection(section: string): void {
    if (!this.isBrowser) return;
    document.getElementById(section)?.scrollIntoView({ behavior: this.scrollBehavior() });

    this.selectedSection.set(section);
    // scroll: 'manual' stops the router jumping straight there and cancelling the smooth scroll
    this.router.navigate([], { fragment: section, replaceUrl: true, scroll: 'manual' });
  }

  @HostListener('window:scroll')
  onScroll() {
    if (!this.isBrowser) return;
    const line = 180 + this.layout.bannerHeight();
    for (const id of this.sectionIds) {
      const el = document.getElementById(id);
      if (!el) continue;

      const rect = el.getBoundingClientRect();

      // section is near top of viewport
      if (rect.top <= line && rect.bottom >= line) {
        this.selectedSection.set(id);
        break;
      }
    }
  }

  trackServiceCategoryClicked(categoryName: string) {
    this.trackingService.serviceCategoryClicked(categoryName);
  }
}
