using System.Net;
using System.Net.Http.Json;
using LearnHub.Api.Models;
using Microsoft.AspNetCore.Mvc.Testing;

namespace LearnHub.Api.Tests;

public class CoursesApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task List_returns_seeded_courses()
    {
        var courses = await _client.GetFromJsonAsync<List<CourseSummaryDto>>("/api/courses");

        Assert.NotNull(courses);
        Assert.Equal(3, courses!.Count);
    }

    [Fact]
    public async Task List_filters_by_search_term()
    {
        var courses = await _client.GetFromJsonAsync<List<CourseSummaryDto>>("/api/courses?search=accessible");

        var only = Assert.Single(courses!);
        Assert.Equal("Accessible Web Forms", only.Title);
    }

    [Fact]
    public async Task Get_unknown_course_returns_404()
    {
        var response = await _client.GetAsync("/api/courses/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Completing_a_lesson_updates_progress()
    {
        var learner = $"learner-{Guid.NewGuid():N}";

        var response = await _client.PostAsJsonAsync("/api/courses/2/progress", new CompleteLessonRequest(learner, 4));
        response.EnsureSuccessStatusCode();

        var progress = await response.Content.ReadFromJsonAsync<ProgressDto>();
        Assert.Equal(50, progress!.PercentComplete);
        Assert.Equal(new[] { 4 }, progress.CompletedLessonIds);
    }

    [Fact]
    public async Task Completing_a_lesson_from_another_course_returns_404()
    {
        var response = await _client.PostAsJsonAsync("/api/courses/2/progress", new CompleteLessonRequest("learner-x", 1));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Missing_learner_id_returns_validation_problem()
    {
        var response = await _client.PostAsJsonAsync("/api/courses/1/progress", new CompleteLessonRequest("", 1));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
