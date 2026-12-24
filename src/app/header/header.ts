import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutStateService } from '../layout-state-service';
import { AnalyticsService } from '../analytics-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'onResize()',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Header {
  public layout = inject(LayoutStateService);
  public trackingService = inject(AnalyticsService);
  public scrolled = signal(false);
  public links = [
    { label: 'Home', path: '/home' },
    { label: 'Services', path: '/services' },
    { label: 'Gallery', path: '/gallery' },
    { label: 'Contact', path: '/contact' },
  ];

  onScroll(): void {
    this.scrolled.set(window.scrollY > 24);
  }

  onResize(): void {
    if (window.innerWidth >= 768) this.closeMenu();
  }

  toggleMenu(): void {
    this.layout.toggleMenu();
  }

  closeMenu(): void {
    this.layout.setMenuOpen(false);
  }

  bookAppointmentClicked() {
    this.trackingService.globalBookAppintmentClicked();
  }
}
