namespace LearnHub.Api.Models;

public class Course
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public required string Summary { get; set; }
    public required string Level { get; set; }
    public int DurationMinutes { get; set; }
    public List<Lesson> Lessons { get; set; } = new();
}

public class Lesson
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public int Order { get; set; }
    public required string Title { get; set; }
    public required string Body { get; set; }
}

/// <summary>
/// A learner's completion of a lesson. Shaped loosely after an xAPI
/// "actor - verb - object" statement so it can be forwarded to an LRS later.
/// </summary>
public class LessonCompletion
{
    public int Id { get; set; }
    public required string LearnerId { get; set; }
    public int CourseId { get; set; }
    public int LessonId { get; set; }
    public DateTimeOffset CompletedAt { get; set; }
}

public record CourseSummaryDto(int Id, string Title, string Summary, string Level, int DurationMinutes, int LessonCount);

public record LessonDto(int Id, int Order, string Title, string Body);

public record CourseDetailDto(int Id, string Title, string Summary, string Level, int DurationMinutes, IReadOnlyList<LessonDto> Lessons);

public record CompleteLessonRequest(string LearnerId, int LessonId);

public record ProgressDto(int CourseId, string LearnerId, IReadOnlyList<int> CompletedLessonIds, int PercentComplete);
