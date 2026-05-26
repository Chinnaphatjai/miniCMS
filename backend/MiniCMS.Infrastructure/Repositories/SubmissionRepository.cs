using Microsoft.EntityFrameworkCore;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Infrastructure.Data;

namespace MiniCMS.Infrastructure.Repositories;

public class SubmissionRepository : ISubmissionRepository
{
    private readonly AppDbContext _context;

    public SubmissionRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Submission?> GetByIdAsync(Guid id)
    {
        return await _context.Submissions
            .Include(s => s.User)
            .Include(s => s.Problem)
            .Include(s => s.Contest)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<IEnumerable<Submission>> GetByContestIdAsync(Guid contestId)
    {
        return await _context.Submissions
            .Where(s => s.ContestId == contestId)
            .Include(s => s.User)
            .Include(s => s.Problem)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Submission>> GetByUserIdAsync(Guid userId)
    {
        return await _context.Submissions
            .Where(s => s.UserId == userId)
            .Include(s => s.User)
            .Include(s => s.Problem)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Submission>> GetByProblemIdAsync(Guid problemId)
    {
        return await _context.Submissions
            .Where(s => s.ProblemId == problemId)
            .Include(s => s.User)
            .Include(s => s.Problem)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
    }

    public async Task<Submission> CreateAsync(Submission submission)
    {
        _context.Submissions.Add(submission);
        await _context.SaveChangesAsync();
        return submission;
    }

    public async Task<Submission> UpdateAsync(Submission submission)
    {
        _context.Submissions.Update(submission);
        await _context.SaveChangesAsync();
        return submission;
    }
}
