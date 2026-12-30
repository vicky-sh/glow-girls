import { Component, ElementRef, inject, OnDestroy, OnInit } from '@angular/core';
import { LayoutStateService } from '../layout-state-service';
import { NoticeService } from '../notice-service';

@Component({
  selector: 'app-notice-banner',
  templateUrl: './notice-banner.html',
  styleUrl: './notice-banner.css',
})
export class NoticeBanner implements OnInit, OnDestroy {
  public notice = inject(NoticeService);
  private layout = inject(LayoutStateService);
  public menuOpen = this.layout.menuOpen;
  private el: HTMLElement = inject(ElementRef).nativeElement;
  private observer?: ResizeObserver;

  ngOnInit(): void {
    if (typeof ResizeObserver === 'undefined') return;

    // Everything that sticks below the banner is offset by its current height
    this.observer = new ResizeObserver(() => {
      const height = this.el.getBoundingClientRect().height;
      this.layout.bannerHeight.set(height);
      document.documentElement.style.setProperty('--banner-h', `${height}px`);
    });
    this.observer.observe(this.el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
