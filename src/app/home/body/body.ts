import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../analytics-service';
import { LayoutStateService } from '../../layout-state-service';
import { openingStatus } from '../../opening-hours';
import { NoticeService } from '../../notice-service';
import { Reveal } from '../../reveal.directive';

@Component({
  selector: 'app-body',
  imports: [RouterLink, Reveal],
  templateUrl: './body.html',
  styleUrl: './body.css',
})
export class Body implements OnInit {
  public trackingService = inject(AnalyticsService);
  public menuOpen = inject(LayoutStateService).menuOpen;
  private notice = inject(NoticeService);
  /** Null in the prerendered HTML, which cannot know the visitor's time. */
  public status = isPlatformBrowser(inject(PLATFORM_ID)) ? openingStatus() : null;
  public isOpen = computed(() => !!this.status?.isOpen && !this.notice.closed());

  public services = [
    {
      name: 'Threading',
      section: 'threading',
      image: 'img/thread.jpg',
      alt: 'Eyebrow being shaped with cotton thread',
      text: 'Precise and gentle threading for perfectly shaped brows and smooth, clean skin — ideal for sensitive areas.',
    },
    {
      name: 'Hair Cutting',
      section: 'hair-cutting',
      image: 'hair-cutting.jpg',
      alt: 'Stylist trimming long dark hair',
      text: 'Expert haircuts tailored to your style, face shape, and personality, leaving you refreshed and confident.',
    },
    {
      name: 'Bleaching',
      section: 'bleaching',
      image: 'img/bleach.jpg',
      alt: 'Cream being massaged into a hand and forearm',
      text: 'Safe and effective bleaching treatments to brighten your skin tone and enhance your natural glow.',
    },
    {
      name: 'Facials',
      section: 'facials',
      image: 'img/facial.jpg',
      alt: 'Client relaxing during a facial',
      text: 'Relaxing facials designed to cleanse, nourish, and rejuvenate your skin for a healthy, radiant look.',
    },
    {
      name: 'Waxing',
      section: 'waxing',
      image: 'img/waxing.jpg',
      alt: 'Wax being applied to a leg by a gloved beautician',
      text: 'Hygienic and professional waxing services for smooth, long-lasting results with minimal discomfort.',
    },
    {
      name: 'Manicure & Pedicure',
      section: 'nail-care',
      image: 'img/manicure.jpg',
      alt: 'Nails being shaped during a manicure',
      text: 'Pampering manicure and pedicure treatments to care for your hands and feet, leaving them soft, neat, and beautiful.',
    },
  ];

  public photos = [7, 1, 2, 4, 3, 6, 8].map((n) => ({
    src: `img/gal${n}-sm.jpg`,
    wide: n === 7,
  }));

  public team = [
    {
      name: 'Nabanita Naiya Sharma',
      role: 'Founder / Beautician',
      image: 'guddi.jpeg',
      text: 'Founder by title, beautician by heart (and boss by default 😎). With over 12 years of hands-on experience, I bring passion, precision, and personal care to every client—because great beauty begins with great care.',
    },
    {
      name: 'Banti Sharma',
      role: 'Manager',
      image: 'banti.jpeg',
      text: 'I am the manager, even if the boss is my wife! I ensure everything runs smoothly behind the scenes so our clients receive the best experience possible. You can call me for any queries or assistance.',
    },
    {
      name: 'Vicky Sharma',
      role: 'Media / Tech',
      image: 'vicky.jpeg',
      text: 'If it’s online, it’s probably me. From social media to the website and appointment system, I keep the tech running so the beauty can shine — proof that beauty and code can coexist.',
    },
  ];

  ngOnInit(): void {
    this.trackingService.homeViewed();
  }
}
