import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'lh-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header">
      <a routerLink="/" class="brand">LearnHub</a>
      <span class="tagline">Short courses, built for everyone</span>
    </header>
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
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
    `,
  ],
})
export class AppComponent {}
