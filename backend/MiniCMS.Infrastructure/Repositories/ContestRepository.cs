using Microsoft.EntityFrameworkCore;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Infrastructure.Data;

namespace MiniCMS.Infrastructure.Repositories;

public class ContestRepository : IContestRepository
{
    private readonly AppDbContext _context;

    public ContestRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Contest?> GetByIdAsync(Guid id)
    {
        return await _context.Contests
            .Include(c => c.CreatedBy)
            .Include(c => c.Problems)
            .Include(c => c.Submissions)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IEnumerable<Contest>> GetAllAsync()
    {
        return await _context.Contests
            .Include(c => c.Problems)
            .Include(c => c.Submissions)
            .OrderByDescending(c => c.StartTime)
            .ToListAsync();
    }

    public async Task<Contest> CreateAsync(Contest contest)
    {
        _context.Contests.Add(contest);
        await _context.SaveChangesAsync();
        return contest;
    }

    public async Task<Contest> UpdateAsync(Contest contest)
    {
        contest.UpdatedAt = DateTime.UtcNow;
        _context.Contests.Update(contest);
        await _context.SaveChangesAsync();
        return contest;
    }

    public async Task DeleteAsync(Guid id)
    {
        var contest = await _context.Contests.FindAsync(id);
        if (contest is not null)
        {
            _context.Contests.Remove(contest);
            await _context.SaveChangesAsync();
        }
    }
}
