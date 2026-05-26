using Microsoft.EntityFrameworkCore;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Infrastructure.Data;

namespace MiniCMS.Infrastructure.Repositories;

public class TestcaseRepository : ITestcaseRepository
{
    private readonly AppDbContext _context;

    public TestcaseRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Testcase?> GetByIdAsync(Guid id)
    {
        return await _context.Testcases.FindAsync(id);
    }

    public async Task<IEnumerable<Testcase>> GetByProblemIdAsync(Guid problemId)
    {
        return await _context.Testcases
            .Where(t => t.ProblemId == problemId)
            .OrderBy(t => t.SortOrder)
            .ToListAsync();
    }

    public async Task<Testcase> CreateAsync(Testcase testcase)
    {
        _context.Testcases.Add(testcase);
        await _context.SaveChangesAsync();
        return testcase;
    }

    public async Task DeleteAsync(Guid id)
    {
        var testcase = await _context.Testcases.FindAsync(id);
        if (testcase is not null)
        {
            _context.Testcases.Remove(testcase);
            await _context.SaveChangesAsync();
        }
    }
}
