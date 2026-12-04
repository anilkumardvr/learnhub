using LearnHub.Api.Data;
using LearnHub.Api.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// SQL Server when a connection string is configured (e.g. Azure SQL), in-memory otherwise.
var connectionString = builder.Configuration.GetConnectionString("LearnHub");
builder.Services.AddDbContext<LearnHubDbContext>(options =>
{
    if (string.IsNullOrWhiteSpace(connectionString))
        options.UseInMemoryDatabase("learnhub");
    else
        options.UseSqlServer(connectionString);
});

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<IProgressService, ProgressService>();
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

const string FrontEndCors = "frontend";
builder.Services.AddCors(options => options.AddPolicy(FrontEndCors, policy =>
    policy.WithOrigins(builder.Configuration["FrontEndOrigin"] ?? "http://localhost:4200")
          .AllowAnyHeader()
          .AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<LearnHubDbContext>();
    db.Database.EnsureCreated();
    SeedData.Apply(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseExceptionHandler();
app.UseCors(FrontEndCors);
app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.Run();

// Exposed for WebApplicationFactory in integration tests.
public partial class Program;
