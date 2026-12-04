import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CourseDetail, CourseSummary, Progress } from './models';

const LEARNER_KEY = 'learnhub.learnerId';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/courses';

  list(search = '', level = ''): Observable<CourseSummary[]> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());
    if (level) params = params.set('level', level);
    return this.http.get<CourseSummary[]>(this.baseUrl, { params });
  }

  get(id: number): Observable<CourseDetail> {
    return this.http.get<CourseDetail>(`${this.baseUrl}/${id}`);
  }

  progress(courseId: number): Observable<Progress> {
    return this.http.get<Progress>(`${this.baseUrl}/${courseId}/progress/${this.learnerId()}`);
  }

  completeLesson(courseId: number, lessonId: number): Observable<Progress> {
    return this.http.post<Progress>(`${this.baseUrl}/${courseId}/progress`, {
      learnerId: this.learnerId(),
      lessonId,
    });
  }

  /** Anonymous learner id kept in the browser until real sign-in exists. */
  learnerId(): string {
    try {
      let id = localStorage.getItem(LEARNER_KEY);
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(LEARNER_KEY, id);
      }
      return id;
    } catch {
      return 'guest';
    }
  }
}
