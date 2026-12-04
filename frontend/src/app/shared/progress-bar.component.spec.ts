import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgressBarComponent } from './progress-bar.component';

describe('ProgressBarComponent', () => {
  let fixture: ComponentFixture<ProgressBarComponent>;

  const bar = () => fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ProgressBarComponent] });
    fixture = TestBed.createComponent(ProgressBarComponent);
  });

  it('exposes its value to assistive technology', () => {
    fixture.componentRef.setInput('value', 40);
    fixture.detectChanges();

    expect(bar().getAttribute('aria-valuenow')).toBe('40');
    expect(bar().getAttribute('aria-valuetext')).toBe('40% complete');
  });

  it('clamps values outside 0-100', () => {
    fixture.componentRef.setInput('value', 140);
    fixture.detectChanges();
    expect(bar().getAttribute('aria-valuenow')).toBe('100');

    fixture.componentRef.setInput('value', -5);
    fixture.detectChanges();
    expect(bar().getAttribute('aria-valuenow')).toBe('0');
  });

  it('uses the provided accessible label', () => {
    fixture.componentRef.setInput('value', 10);
    fixture.componentRef.setInput('label', 'Forms course progress');
    fixture.detectChanges();

    expect(bar().getAttribute('aria-label')).toBe('Forms course progress');
  });
});
