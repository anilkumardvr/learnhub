import { Component, computed, input } from '@angular/core';

/** Accessible progress bar: exposes role="progressbar" with its value to assistive tech. */
@Component({
  selector: 'lh-progress-bar',
  standalone: true,
  template: `
    <div
      class="track"
      role="progressbar"
      [attr.aria-label]="label()"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="clamped()"
      [attr.aria-valuetext]="clamped() + '% complete'"
    >
      <div class="fill" [style.width.%]="clamped()"></div>
    </div>
    <span class="value" aria-hidden="true">{{ clamped() }}%</span>
  `,
  styles: [
    `
      :host {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .track {
        flex: 1;
        height: 0.625rem;
        background: #d0d7de;
        border-radius: 999px;
        overflow: hidden;
      }
      .fill {
        height: 100%;
        background: var(--lh-success);
        transition: width 200ms ease-out;
      }
      .value {
        min-width: 3ch;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
    `,
  ],
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly label = input('Course progress');

  readonly clamped = computed(() => Math.max(0, Math.min(100, Math.round(this.value()))));
}
