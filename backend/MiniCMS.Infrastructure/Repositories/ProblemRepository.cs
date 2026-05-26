using Microsoft.EntityFrameworkCore;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Infrastructure.Data;

namespace MiniCMS.Infrastructure.Repositories;

public class ProblemRepository : IProblemRepository
{
    private readonly AppDbContext _context;

    public ProblemRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Problem?> GetByIdAsync(Guid id)
    {
        return await _context.Problems
            .Include(p => p.Testcases)
            .Include(p => p.Contest)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<Problem>> GetByContestIdAsync(Guid contestId)
    {
        return await _context.Problems
            .Where(p => p.ContestId == contestId)
            .Include(p => p.Testcases)
            .OrderBy(p => p.SortOrder)
            .ToListAsync();
    }

    public async Task<Problem> CreateAsync(Problem problem)
    {
        _context.Problems.Add(problem);
        await _context.SaveChangesAsync();
        return problem;
    }

    public async Task<Problem> UpdateAsync(Problem problem)
    {
        problem.UpdatedAt = DateTime.UtcNow;
        _context.Problems.Update(problem);
        await _context.SaveChangesAsync();
        return problem;
    }

    public async Task DeleteAsync(Guid id)
    {
        var problem = await _context.Problems.FindAsync(id);
        if (problem is not null)
        {
            _context.Problems.Remove(problem);
            await _context.SaveChangesAsync();
        }
    }
}
