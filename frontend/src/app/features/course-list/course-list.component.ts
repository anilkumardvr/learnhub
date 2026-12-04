import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, of, startWith, switchMap, tap } from 'rxjs';
import { CourseService } from '../../core/course.service';
import { CourseSummary } from '../../core/models';

@Component({
  selector: 'lh-course-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './course-list.component.html',
  styleUrl: './course-list.component.scss',
})
export class CourseListComponent implements OnInit {
  private readonly courses = inject(CourseService);
  private readonly destroyRef = inject(DestroyRef);

  readonly levels = ['Beginner', 'Intermediate', 'Advanced'] as const;

  readonly filters = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    level: new FormControl('', { nonNullable: true }),
  });

  readonly results = signal<CourseSummary[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.filters.valueChanges
      .pipe(
        startWith(this.filters.getRawValue()),
        debounceTime(250),
        distinctUntilChanged((a, b) => a.search === b.search && a.level === b.level),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(({ search, level }) =>
          this.courses.list(search ?? '', level ?? '').pipe(
            catchError(() => {
              this.error.set('Courses could not be loaded. Please try again.');
              return of([] as CourseSummary[]);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((list) => {
        this.results.set(list);
        this.loading.set(false);
      });
  }

  clear(): void {
    this.filters.reset();
  }
}
