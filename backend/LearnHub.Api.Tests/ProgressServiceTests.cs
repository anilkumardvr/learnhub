using LearnHub.Api.Services;

namespace LearnHub.Api.Tests;

public class ProgressServiceTests
{
    [Theory]
    [InlineData(0, 3, 0)]
    [InlineData(1, 3, 33)]
    [InlineData(2, 3, 67)]
    [InlineData(3, 3, 100)]
    [InlineData(5, 3, 100)]
    [InlineData(1, 0, 0)]
    public void CalculatePercent_rounds_and_clamps(int completed, int total, int expected)
    {
        Assert.Equal(expected, ProgressService.CalculatePercent(completed, total));
    }
}
