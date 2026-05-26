namespace MiniCMS.Application.DTOs.Testcase;

public class TestcaseDto
{
    public Guid Id { get; set; }
    public Guid ProblemId { get; set; }
    public string InputPath { get; set; } = string.Empty;
    public string OutputPath { get; set; } = string.Empty;
    public bool IsSample { get; set; }
    public int SortOrder { get; set; }
    public int Points { get; set; }
    public DateTime CreatedAt { get; set; }
}
