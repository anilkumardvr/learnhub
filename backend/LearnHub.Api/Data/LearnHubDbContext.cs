using LearnHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Api.Data;

public class LearnHubDbContext(DbContextOptions<LearnHubDbContext> options) : DbContext(options)
{
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
    public DbSet<LessonCompletion> Completions => Set<LessonCompletion>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Catalogue content is seeded with fixed ids, so the database must not generate them.
        modelBuilder.Entity<Course>().Property(c => c.Id).ValueGeneratedNever();
        modelBuilder.Entity<Lesson>().Property(l => l.Id).ValueGeneratedNever();

        modelBuilder.Entity<Course>()
            .HasMany(c => c.Lessons)
            .WithOne()
            .HasForeignKey(l => l.CourseId);

        modelBuilder.Entity<LessonCompletion>()
            .Property(c => c.LearnerId)
            .HasMaxLength(128);

        modelBuilder.Entity<LessonCompletion>()
            .HasIndex(c => new { c.LearnerId, c.LessonId })
            .IsUnique();
    }
}

public static class SeedData
{
    public static void Apply(LearnHubDbContext db)
    {
        if (db.Courses.Any()) return;

        db.Courses.AddRange(
            new Course
            {
                Id = 1,
                Title = "Accessible Web Forms",
                Summary = "Build forms that work with keyboards and screen readers and meet WCAG 2.1 AA.",
                Level = "Beginner",
                DurationMinutes = 45,
                Lessons =
                {
                    new Lesson { Id = 1, Order = 1, Title = "Labels and instructions", Body = "Every input needs a programmatic label. Placeholder text is not a label." },
                    new Lesson { Id = 2, Order = 2, Title = "Error messages", Body = "Announce errors with aria-live and link each message to its field with aria-describedby." },
                    new Lesson { Id = 3, Order = 3, Title = "Focus management", Body = "Move focus to the first invalid field on submit and keep a visible focus ring." },
                }
            },
            new Course
            {
                Id = 2,
                Title = "REST APIs with ASP.NET Core",
                Summary = "Design resource-oriented endpoints, validate input and return problem details.",
                Level = "Intermediate",
                DurationMinutes = 60,
                Lessons =
                {
                    new Lesson { Id = 4, Order = 1, Title = "Resources and verbs", Body = "Model nouns as resources and use HTTP verbs for intent." },
                    new Lesson { Id = 5, Order = 2, Title = "Validation and ProblemDetails", Body = "Return RFC 7807 problem details for 4xx responses." },
                }
            },
            new Course
            {
                Id = 3,
                Title = "Shipping with GitHub Actions",
                Summary = "Test, build and deploy a full-stack app on every pull request.",
                Level = "Intermediate",
                DurationMinutes = 50,
                Lessons =
                {
                    new Lesson { Id = 6, Order = 1, Title = "Jobs and matrices", Body = "Run front-end and back-end jobs in parallel." },
                    new Lesson { Id = 7, Order = 2, Title = "Deploying to Azure", Body = "Use OIDC federation instead of long-lived secrets." },
                }
            });

        db.SaveChanges();
    }
}
