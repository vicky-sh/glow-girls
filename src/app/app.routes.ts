import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Services } from './services/services';
import { NotFound } from './not-found/not-found';
import { Gallery } from './gallery/gallery';
import { Contact } from './contact/contact';

// When adding a page, also add it to public/sitemap.xml and "github-pages-build" in package.json
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Home,
    title: 'Ladies Beauty Parlour in Santoshpur, Kolkata | Glow Girls',
    data: {
      description:
        "Glow Girls is a ladies' beauty parlour in Santoshpur, Kolkata, offering threading, haircuts, facials, bleaching, waxing, manicures and pedicures. Book online.",
    },
  },
  {
    path: 'home',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: 'services',
    component: Services,
    title: 'Threading, Facial, Haircut & Waxing Prices | Glow Girls Kolkata',
    data: {
      description:
        'See prices for threading, haircuts, facials, bleaching, waxing, manicures and pedicures at Glow Girls in Santoshpur, Kolkata, and book your appointment online.',
    },
  },
  {
    path: 'gallery',
    component: Gallery,
    title: 'Parlour Photos | Glow Girls, Santoshpur, Kolkata',
    data: {
      description:
        "Take a look inside Glow Girls, a ladies' beauty parlour in Santoshpur, Kolkata: photos of our shopfront, styling chairs and wash station.",
    },
  },
  {
    path: 'contact',
    component: Contact,
    title: 'Contact, Address & Opening Hours | Glow Girls, Santoshpur',
    data: {
      description:
        'Visit Glow Girls at A/20, Sammilani Park Rd, Santoshpur, Kolkata 700075. Open 10 am to 8 pm, closed on Tuesdays. Call +91 75968 86191 or send us a message.',
    },
  },
  {
    // Built as 404.html, which GitHub Pages serves for unknown URLs
    path: '404',
    component: NotFound,
    title: 'Page not found | Glow Girls',
  },
  {
    path: '**',
    component: NotFound,
    title: 'Page not found | Glow Girls',
  },
];
