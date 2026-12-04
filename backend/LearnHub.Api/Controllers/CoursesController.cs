using LearnHub.Api.Data;
using LearnHub.Api.Models;
using LearnHub.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Api.Controllers;

[ApiController]
[Route("api/courses")]
public class CoursesController(LearnHubDbContext db, IProgressService progress) : ControllerBase
{
    /// <summary>Lists courses, optionally filtered by a search term and level.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CourseSummaryDto>>> List(
        [FromQuery] string? search, [FromQuery] string? level, CancellationToken ct)
    {
        var query = db.Courses.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(c => c.Title.ToLower().Contains(term) || c.Summary.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(level))
        {
            query = query.Where(c => c.Level == level);
        }

        var courses = await query
            .OrderBy(c => c.Title)
            .Select(c => new CourseSummaryDto(c.Id, c.Title, c.Summary, c.Level, c.DurationMinutes, c.Lessons.Count))
            .ToListAsync(ct);

        return Ok(courses);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CourseDetailDto>> Get(int id, CancellationToken ct)
    {
        var course = await db.Courses
            .AsNoTracking()
            .Include(c => c.Lessons)
            .FirstOrDefaultAsync(c => c.Id == id, ct);

        if (course is null) return NotFound();

        var lessons = course.Lessons
            .OrderBy(l => l.Order)
            .Select(l => new LessonDto(l.Id, l.Order, l.Title, l.Body))
            .ToList();

        return Ok(new CourseDetailDto(course.Id, course.Title, course.Summary, course.Level, course.DurationMinutes, lessons));
    }

    [HttpGet("{id:int}/progress/{learnerId}")]
    public async Task<ActionResult<ProgressDto>> GetProgress(int id, string learnerId, CancellationToken ct)
    {
        var result = await progress.GetAsync(id, learnerId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("{id:int}/progress")]
    public async Task<ActionResult<ProgressDto>> CompleteLesson(int id, CompleteLessonRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.LearnerId))
        {
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                [nameof(request.LearnerId)] = ["LearnerId is required."],
            }));
        }

        var result = await progress.CompleteLessonAsync(id, request, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
