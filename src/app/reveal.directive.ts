import { Directive, ElementRef, inject, input, numberAttribute, OnDestroy, OnInit } from '@angular/core';

/** Fades an element up the first time it scrolls into view. Optional value: delay in ms. */
@Directive({ selector: '[appReveal]' })
export class Reveal implements OnInit, OnDestroy {
  public delay = input(0, { alias: 'appReveal', transform: numberAttribute });
  private el: HTMLElement = inject(ElementRef).nativeElement;
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    // Without observer support the content simply stays visible.
    if (typeof IntersectionObserver === 'undefined') return;

    this.el.classList.add('reveal');
    this.el.style.setProperty('--reveal-delay', `${this.delay() || 0}ms`);
    this.observer = new IntersectionObserver(
      ([entry]) => {
        // Also reveal anything already scrolled past, e.g. after jumping to a section.
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
          this.el.classList.add('reveal-in');
          this.observer?.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    this.observer.observe(this.el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
