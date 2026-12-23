import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CourseService } from './course.service';
import { demoApiInterceptor } from './demo-api.interceptor';

describe('demoApiInterceptor', () => {
  let service: CourseService;

  beforeEach(() => {
    localStorage.removeItem('learnhub.demo.completed');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([demoApiInterceptor]))],
    });
    service = TestBed.inject(CourseService);
  });

  it('filters courses by search and level', async () => {
    expect((await firstValueFrom(service.list())).length).toBe(3);
    expect((await firstValueFrom(service.list('FORMS'))).map((c) => c.id)).toEqual([1]);
    expect((await firstValueFrom(service.list('', 'Intermediate'))).map((c) => c.id)).toEqual([2, 3]);
  });

  it('saves a completed lesson once and keeps it for later reads', async () => {
    await firstValueFrom(service.completeLesson(2, 4));
    await firstValueFrom(service.completeLesson(2, 4));

    const progress = await firstValueFrom(service.progress(2));
    expect(progress.completedLessonIds).toEqual([4]);
    expect(progress.percentComplete).toBe(50);
  });

  it('returns 404 for an unknown course and for a lesson from another course', async () => {
    for (const call of [service.get(99), service.completeLesson(1, 4)]) {
      const error = await firstValueFrom<unknown>(call).catch((e) => e);
      expect((error as HttpErrorResponse).status).toBe(404);
    }
  });
});
