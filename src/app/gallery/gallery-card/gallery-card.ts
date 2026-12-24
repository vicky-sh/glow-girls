import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-gallery-card',
  imports: [],
  templateUrl: './gallery-card.html',
  styleUrl: './gallery-card.css',
})
export class GalleryCard {
  image = input.required<string>();
  alt = input.required<string>();
  opened = output<void>();
}
