import { Component, computed, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { GalleryCard } from './gallery-card/gallery-card';
import { AnalyticsService } from '../analytics-service';
import { Reveal } from '../reveal.directive';

@Component({
  selector: 'app-gallery',
  imports: [GalleryCard, Reveal],
  templateUrl: './gallery.html',
  styleUrl: './gallery.css',
})
export class Gallery implements OnInit {
  public trackingService = inject(AnalyticsService);
  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('lightbox');

  // `layout` keeps every row full: 3 columns on larger screens, 2 on phones
  public photos = [
    { id: 'gal7', alt: 'Glow Girls sign above the shopfront', layout: 'col-span-2 aspect-[3/2]' },
    {
      id: 'gal8',
      alt: 'Parlour entrance lit up at night',
      layout: 'max-sm:col-span-2 max-sm:aspect-[3/2]',
    },
    { id: 'gal1', alt: 'Styling chairs facing the mirrors', layout: 'aspect-[3/4]' },
    { id: 'gal2', alt: 'Chairs and wash station', layout: 'aspect-[3/4]' },
    { id: 'gal3', alt: 'Black leather styling chair', layout: 'aspect-[3/4]' },
    { id: 'gal4', alt: 'Aqua wall with mirrors and the entrance', layout: 'aspect-[3/4]' },
    { id: 'gal5', alt: 'Chair beneath the floral painting', layout: 'aspect-[3/4]' },
    { id: 'gal6', alt: 'Hood dryer beside a mirror', layout: 'aspect-[3/4]' },
  ];
  public index = signal(0);
  public current = computed(() => this.photos[this.index()]);

  ngOnInit(): void {
    this.trackingService.galleryViewed();
  }

  open(index: number): void {
    this.index.set(index);
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  step(by: number): void {
    this.index.update((i) => (i + by + this.photos.length) % this.photos.length);
  }
}
