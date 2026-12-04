using LearnHub.Api.Data;
using LearnHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Api.Services;

public interface IProgressService
{
    Task<ProgressDto?> GetAsync(int courseId, string learnerId, CancellationToken ct = default);
    Task<ProgressDto?> CompleteLessonAsync(int courseId, CompleteLessonRequest request, CancellationToken ct = default);
}

public class ProgressService(LearnHubDbContext db, TimeProvider clock) : IProgressService
{
    public async Task<ProgressDto?> GetAsync(int courseId, string learnerId, CancellationToken ct = default)
    {
        var lessonIds = await db.Lessons
            .Where(l => l.CourseId == courseId)
            .Select(l => l.Id)
            .ToListAsync(ct);

        if (lessonIds.Count == 0) return null;

        var completed = await db.Completions
            .Where(c => c.CourseId == courseId && c.LearnerId == learnerId)
            .Select(c => c.LessonId)
            .OrderBy(id => id)
            .ToListAsync(ct);

        return new ProgressDto(courseId, learnerId, completed, CalculatePercent(completed.Count, lessonIds.Count));
    }

    public async Task<ProgressDto?> CompleteLessonAsync(int courseId, CompleteLessonRequest request, CancellationToken ct = default)
    {
        var lessonBelongsToCourse = await db.Lessons
            .AnyAsync(l => l.Id == request.LessonId && l.CourseId == courseId, ct);

        if (!lessonBelongsToCourse) return null;

        var alreadyDone = await db.Completions
            .AnyAsync(c => c.LearnerId == request.LearnerId && c.LessonId == request.LessonId, ct);

        if (!alreadyDone)
        {
            db.Completions.Add(new LessonCompletion
            {
                LearnerId = request.LearnerId,
                CourseId = courseId,
                LessonId = request.LessonId,
                CompletedAt = clock.GetUtcNow(),
            });
            await db.SaveChangesAsync(ct);
        }

        return await GetAsync(courseId, request.LearnerId, ct);
    }

    public static int CalculatePercent(int completed, int total) =>
        total <= 0 ? 0 : (int)Math.Round(100.0 * Math.Min(completed, total) / total);
}
