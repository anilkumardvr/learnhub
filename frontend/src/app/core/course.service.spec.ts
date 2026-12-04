import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CourseService } from './course.service';

describe('CourseService', () => {
  let service: CourseService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CourseService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends trimmed search and level as query params', () => {
    service.list('  forms ', 'Beginner').subscribe();

    const req = http.expectOne((r) => r.url === '/api/courses');
    expect(req.request.params.get('search')).toBe('forms');
    expect(req.request.params.get('level')).toBe('Beginner');
    req.flush([]);
  });

  it('omits empty filters', () => {
    service.list('', '').subscribe();

    const req = http.expectOne('/api/courses');
    expect(req.request.params.keys().length).toBe(0);
    req.flush([]);
  });

  it('posts lesson completion with a stable learner id', () => {
    const learner = service.learnerId();
    service.completeLesson(2, 4).subscribe();

    const req = http.expectOne('/api/courses/2/progress');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ learnerId: learner, lessonId: 4 });
    req.flush({ courseId: 2, learnerId: learner, completedLessonIds: [4], percentComplete: 50 });
  });
});
