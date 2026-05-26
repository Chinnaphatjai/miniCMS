using MiniCMS.Application.DTOs.Problem;
using MiniCMS.Application.DTOs.Testcase;

namespace MiniCMS.Application.Interfaces;

public interface IProblemService
{
    Task<ProblemDto> CreateAsync(Guid contestId, CreateProblemRequest request);
    Task<ProblemDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<ProblemDto>> GetByContestIdAsync(Guid contestId);
    Task<ProblemDto> UpdateAsync(Guid id, UpdateProblemRequest request);
    Task DeleteAsync(Guid id);
    Task SaveStatementPdfAsync(Guid id, System.IO.Stream pdfStream, string fileName);
    Task<string?> GetStatementPdfPathAsync(Guid id);

    // Testcase management
    Task<IEnumerable<TestcaseDto>> GetTestcasesAsync(Guid problemId);
    Task<TestcaseDto> AddTestcaseAsync(Guid problemId, AddTestcaseRequest request, System.IO.Stream inputStream, System.IO.Stream outputStream);
    Task DeleteTestcaseAsync(Guid testcaseId);
}
