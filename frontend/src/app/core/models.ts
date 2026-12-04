export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface CourseSummary {
  id: number;
  title: string;
  summary: string;
  level: CourseLevel;
  durationMinutes: number;
  lessonCount: number;
}

export interface Lesson {
  id: number;
  order: number;
  title: string;
  body: string;
}

export interface CourseDetail extends Omit<CourseSummary, 'lessonCount'> {
  lessons: Lesson[];
}

export interface Progress {
  courseId: number;
  learnerId: string;
  completedLessonIds: number[];
  percentComplete: number;
}
