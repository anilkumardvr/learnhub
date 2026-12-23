import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { CourseDetail, CourseSummary, Progress } from './models';

const STORAGE_KEY = 'learnhub.demo.completed';

/** Same catalogue as SeedData in backend/LearnHub.Api/Data/LearnHubDbContext.cs. */
const COURSES: CourseDetail[] = [
  {
    id: 1,
    title: 'Accessible Web Forms',
    summary: 'Build forms that work with keyboards and screen readers and meet WCAG 2.1 AA.',
    level: 'Beginner',
    durationMinutes: 45,
    lessons: [
      { id: 1, order: 1, title: 'Labels and instructions', body: 'Every input needs a programmatic label. Placeholder text is not a label.' },
      { id: 2, order: 2, title: 'Error messages', body: 'Announce errors with aria-live and link each message to its field with aria-describedby.' },
      { id: 3, order: 3, title: 'Focus management', body: 'Move focus to the first invalid field on submit and keep a visible focus ring.' },
    ],
  },
  {
    id: 2,
    title: 'REST APIs with ASP.NET Core',
    summary: 'Design resource-oriented endpoints, validate input and return problem details.',
    level: 'Intermediate',
    durationMinutes: 60,
    lessons: [
      { id: 4, order: 1, title: 'Resources and verbs', body: 'Model nouns as resources and use HTTP verbs for intent.' },
      { id: 5, order: 2, title: 'Validation and ProblemDetails', body: 'Return RFC 7807 problem details for 4xx responses.' },
    ],
  },
  {
    id: 3,
    title: 'Shipping with GitHub Actions',
    summary: 'Test, build and deploy a full-stack app on every pull request.',
    level: 'Intermediate',
    durationMinutes: 50,
    lessons: [
      { id: 6, order: 1, title: 'Jobs and matrices', body: 'Run front-end and back-end jobs in parallel.' },
      { id: 7, order: 2, title: 'Deploying to Azure', body: 'Use OIDC federation instead of long-lived secrets.' },
    ],
  },
];

// Fallback for browsers that block localStorage: progress then lasts until reload.
let memory: number[] = [];

/** Answers /api/courses calls in the browser, mirroring CoursesController. */
export const demoApiInterceptor: HttpInterceptorFn = (req, next) => {
  const match = /^\/api\/courses(?:\/(\d+)(\/progress(?:\/([^/]+))?)?)?$/.exec(req.url);
  if (!match) return next(req);

  const [, id, progressPath, learnerId] = match;
  if (!id) return ok(req, list(req.params.get('search'), req.params.get('level')));

  const course = COURSES.find((c) => c.id === Number(id));
  if (!course) return notFound(req);
  if (!progressPath) return ok(req, course);

  if (req.method === 'POST') {
    const body = req.body as { learnerId: string; lessonId: number };
    if (!course.lessons.some((l) => l.id === body.lessonId)) return notFound(req);
    save([...new Set([...load(), body.lessonId])]);
    return ok(req, progress(course, body.learnerId));
  }
  return ok(req, progress(course, learnerId ?? ''));
};

function list(search: string | null, level: string | null): CourseSummary[] {
  const term = (search ?? '').trim().toLowerCase();
  return COURSES.filter(
    (c) =>
      (!term || c.title.toLowerCase().includes(term) || c.summary.toLowerCase().includes(term)) &&
      (!level || c.level === level),
  )
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(({ lessons, ...course }) => ({ ...course, lessonCount: lessons.length }));
}

function progress(course: CourseDetail, learnerId: string): Progress {
  const done = load();
  const completedLessonIds = course.lessons.map((l) => l.id).filter((id) => done.includes(id));
  return {
    courseId: course.id,
    learnerId,
    completedLessonIds,
    percentComplete: Math.round((100 * completedLessonIds.length) / course.lessons.length),
  };
}

function load(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return Array.isArray(saved) ? saved : memory;
  } catch {
    return memory;
  }
}

function save(ids: number[]): void {
  memory = ids;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage is blocked; the in-memory copy still works for this visit.
  }
}

function ok<T>(req: HttpRequest<unknown>, body: T): Observable<HttpResponse<T>> {
  return of(new HttpResponse({ status: 200, url: req.url, body }));
}

function notFound(req: HttpRequest<unknown>): Observable<never> {
  return throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }));
}
