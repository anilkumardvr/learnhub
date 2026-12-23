import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';

@Component({
  selector: 'lh-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <a class="skip-link" href="#main" (click)="skipTo($event, main)">Skip to main content</a>
    <header class="site-header">
      <a routerLink="/" class="brand">LearnHub</a>
      <span class="tagline">Short courses, built for everyone</span>
    </header>
    <main #main id="main" tabindex="-1">
      <router-outlet />
    </main>
    @if (demo) {
      <footer class="demo-note">
        Demo with sample data. Your progress is saved only in this browser.
        <a href="https://github.com/anilkumardvr/learnhub">Source code, including the ASP.NET Core API</a>
      </footer>
    }
  `,
  styles: [
    `
      .skip-link {
        position: absolute;
        left: 1rem;
        top: -3rem;
        padding: 0.5rem 1rem;
        background: var(--lh-ink);
        color: var(--lh-paper);
        border-radius: var(--lh-radius);
        z-index: 10;
      }
      .skip-link:focus {
        top: 1rem;
      }
      .site-header {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 0.75rem;
        padding: 1rem clamp(1rem, 4vw, 3rem);
        background: var(--lh-paper);
        border-bottom: 1px solid #d0d7de;
      }
      .brand {
        font-size: 1.375rem;
        font-weight: 800;
        text-decoration: none;
        color: var(--lh-ink);
      }
      .tagline {
        color: var(--lh-muted);
      }
      main {
        max-width: 72rem;
        margin: 0 auto;
        padding: 1.5rem clamp(1rem, 4vw, 3rem) 3rem;
      }
      main:focus {
        outline: none;
      }
      .demo-note {
        max-width: 72rem;
        margin: 0 auto;
        padding: 0 clamp(1rem, 4vw, 3rem) 2rem;
        color: var(--lh-muted);
      }
    `,
  ],
})
export class AppComponent {
  protected readonly demo = environment.demo;

  /** "#main" resolves against <base href>, which would leave the current page, so move focus here. */
  protected skipTo(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
