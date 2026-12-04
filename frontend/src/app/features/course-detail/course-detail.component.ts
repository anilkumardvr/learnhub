import { Component, ElementRef, OnInit, inject, input, signal, viewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CourseService } from '../../core/course.service';
import { CourseDetail, Lesson, Progress } from '../../core/models';
import { ProgressBarComponent } from '../../shared/progress-bar.component';

@Component({
  selector: 'lh-course-detail',
  standalone: true,
  imports: [RouterLink, ProgressBarComponent],
  template: `
    <a routerLink="/" class="back">← All courses</a>

    @if (course(); as c) {
      <h1 #heading tabindex="-1">{{ c.title }}</h1>
      <p class="lead">{{ c.summary }}</p>

      <lh-progress-bar [value]="progress()?.percentComplete ?? 0" [label]="c.title + ' progress'" />
      <p class="visually-hidden" aria-live="polite">{{ announcement() }}</p>

      <ol class="lessons">
        @for (lesson of c.lessons; track lesson.id) {
          <li [class.done]="isDone(lesson)">
            <h2>{{ lesson.title }}</h2>
            <p>{{ lesson.body }}</p>
            <button
              type="button"
              class="btn"
              [disabled]="isDone(lesson) || saving() === lesson.id"
              (click)="complete(lesson)"
            >
              {{ isDone(lesson) ? 'Completed' : 'Mark as complete' }}
              @if (!isDone(lesson)) {
                <span class="visually-hidden">: {{ lesson.title }}</span>
              }
            </button>
          </li>
        }
      </ol>
    } @else if (notFound()) {
      <h1>Course not found</h1>
      <p>This course may have been removed. <a routerLink="/">Browse all courses</a>.</p>
    } @else {
      <p aria-live="polite">Loading course…</p>
    }
  `,
  styles: [
    `
      .back {
        display: inline-block;
        margin-bottom: 1rem;
      }
      .lead {
        font-size: 1.125rem;
        color: var(--lh-muted);
      }
      .lessons {
        padding-left: 1.25rem;
        display: grid;
        gap: 1rem;
      }
      .lessons li {
        padding: 1rem 1.25rem;
        background: var(--lh-paper);
        border: 1px solid #d0d7de;
        border-radius: var(--lh-radius);
      }
      .lessons li.done {
        border-left: 6px solid var(--lh-success);
      }
      .lessons h2 {
        margin-top: 0;
        font-size: 1.125rem;
      }
    `,
  ],
})
export class CourseDetailComponent implements OnInit {
  private readonly courses = inject(CourseService);
  private readonly title = inject(Title);

  /** Bound from the :id route parameter via withComponentInputBinding(). */
  readonly id = input.required<string>();

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  readonly course = signal<CourseDetail | null>(null);
  readonly progress = signal<Progress | null>(null);
  readonly notFound = signal(false);
  readonly saving = signal<number | null>(null);
  readonly announcement = signal('');

  ngOnInit(): void {
    const courseId = Number(this.id());
    forkJoin({ course: this.courses.get(courseId), progress: this.courses.progress(courseId) }).subscribe({
      next: ({ course, progress }) => {
        this.course.set(course);
        this.progress.set(progress);
        this.title.setTitle(`${course.title} | LearnHub`);
        // Move focus to the new page heading so screen reader users know the view changed.
        queueMicrotask(() => this.heading()?.nativeElement.focus());
      },
      error: () => this.notFound.set(true),
    });
  }

  isDone(lesson: Lesson): boolean {
    return this.progress()?.completedLessonIds.includes(lesson.id) ?? false;
  }

  complete(lesson: Lesson): void {
    const course = this.course();
    if (!course) return;

    this.saving.set(lesson.id);
    this.courses.completeLesson(course.id, lesson.id).subscribe({
      next: (progress) => {
        this.progress.set(progress);
        this.saving.set(null);
        this.announcement.set(`${lesson.title} completed. Course is ${progress.percentComplete}% complete.`);
      },
      error: () => {
        this.saving.set(null);
        this.announcement.set(`Could not save progress for ${lesson.title}. Please try again.`);
      },
    });
  }
}
