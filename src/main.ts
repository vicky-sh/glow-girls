import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Send old /#/services links to /services
if (/^#\/(?!\/)/.test(location.hash)) {
  history.replaceState(null, '', location.hash.slice(1));
}

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
