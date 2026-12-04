import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Courses | LearnHub',
    loadComponent: () =>
      import('./features/course-list/course-list.component').then((m) => m.CourseListComponent),
  },
  {
    path: 'courses/:id',
    title: 'Course | LearnHub',
    loadComponent: () =>
      import('./features/course-detail/course-detail.component').then((m) => m.CourseDetailComponent),
  },
  { path: '**', redirectTo: '' },
];
