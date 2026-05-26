using Microsoft.EntityFrameworkCore;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Infrastructure.Data;

namespace MiniCMS.Infrastructure.Repositories;

public class ClarificationRepository : IClarificationRepository
{
    private readonly AppDbContext _context;

    public ClarificationRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Clarification?> GetByIdAsync(Guid id)
    {
        return await _context.Clarifications
            .Include(c => c.User)
            .Include(c => c.AnsweredBy)
            .Include(c => c.Problem)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IEnumerable<Clarification>> GetByContestIdAsync(Guid contestId)
    {
        return await _context.Clarifications
            .Where(c => c.ContestId == contestId)
            .Include(c => c.User)
            .Include(c => c.AnsweredBy)
            .Include(c => c.Problem)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Clarification>> GetByUserIdAsync(Guid userId)
    {
        return await _context.Clarifications
            .Where(c => c.UserId == userId)
            .Include(c => c.User)
            .Include(c => c.AnsweredBy)
            .Include(c => c.Problem)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
    }

    public async Task<Clarification> CreateAsync(Clarification clarification)
    {
        _context.Clarifications.Add(clarification);
        await _context.SaveChangesAsync();
        return clarification;
    }

    public async Task<Clarification> UpdateAsync(Clarification clarification)
    {
        _context.Clarifications.Update(clarification);
        await _context.SaveChangesAsync();
        return clarification;
    }
}
