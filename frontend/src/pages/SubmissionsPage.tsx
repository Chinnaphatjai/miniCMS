import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import submissionService, { type SubmissionDto } from '../services/submissionService';
import { 
  ArrowLeft,
  FileCode,
  Clock,
  Cpu,
  Trophy,
  Calendar,
  User,
  Activity,
  Terminal,
  Play
} from 'lucide-react';

export const SubmissionsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState<SubmissionDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock grading form state
  const [gradeVerdict, setGradeVerdict] = useState('Accepted');
  const [gradeScore, setGradeScore] = useState(100);
  const [gradeTime, setGradeTime] = useState(50);
  const [gradeMemory, setGradeMemory] = useState(12800);
  const [compilerOutput, setCompilerOutput] = useState('');
  const [grading, setGrading] = useState(false);

  const isAdmin = user?.role === 'SuperAdmin' || user?.role === 'Admin' || user?.role === 'Teacher';

  const fetchSubmission = async () => {
    if (!id) return;
    try {
      const data = await submissionService.getSubmission(id);
      setSubmission(data);
      if (data.compilerOutput) setCompilerOutput(data.compilerOutput);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load submission details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmission();
  }, [id]);

  const handleMockGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || grading) return;
    setGrading(true);
    try {
      await submissionService.updateVerdict(id, {
        verdict: gradeVerdict,
        score: Number(gradeScore),
        executionTimeMs: Number(gradeTime),
        memoryUsedKb: Number(gradeMemory),
        compilerOutput: compilerOutput || undefined
      });
      alert('Submission graded successfully!');
      fetchSubmission();
    } catch (err: any) {
      alert('Failed to trigger mock grading.');
    } finally {
      setGrading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading submission details...</p>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Submission Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Submission could not be located.'}</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary">
          Go Back
        </button>
      </div>
    );
  }

  const getVerdictBadge = (verdict: string) => {
    switch (verdict) {
      case 'Accepted':
        return <span className="badge badge-success" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Accepted</span>;
      case 'Pending':
        return <span className="badge badge-warning" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Pending Evaluation</span>;
      default:
        return <span className="badge badge-danger" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>{verdict}</span>;
    }
  };

  return (
    <div>
      {/* Back button */}
      <div style={{ marginBottom: '1.5rem' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> Back to previous view
        </button>
        <h1 className="page-title">Submission Details</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Submission ID: <strong style={{ color: 'var(--text-main)' }}>{submission.id}</strong>
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '3fr 2fr' : '1fr', gap: '1.5rem', alignItems: 'flex-start' }}>
        
        {/* Left Side: Metadata and Code Viewer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Metadata Grid */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileCode size={20} style={{ color: 'var(--accent)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PROBLEM</div>
                <div style={{ fontWeight: 600 }}>{submission.problemShortName}. {submission.problemTitle}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} style={{ color: 'var(--accent)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CONTESTANT</div>
                <div style={{ fontWeight: 600 }}>{submission.username}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} style={{ color: 'var(--accent)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>EXECUTION TIME</div>
                <div style={{ fontWeight: 600 }}>{submission.executionTimeMs !== undefined ? `${submission.executionTimeMs} ms` : '—'}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Cpu size={20} style={{ color: 'var(--accent)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>MEMORY USED</div>
                <div style={{ fontWeight: 600 }}>{submission.memoryUsedKb !== undefined ? `${Math.round(submission.memoryUsedKb / 1024)} MB` : '—'}</div>
              </div>
            </div>
          </div>

          {/* Submission Verdict card */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>EVALUATION STATUS</div>
              {getVerdictBadge(submission.verdict)}
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>SCORE ACQUIRED</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)' }}>{submission.score} <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-muted)' }}>/ 100</span></div>
            </div>
          </div>

          {/* Source Code Viewer */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <FileCode size={16} /> Submitted Source Code ({submission.language})
            </h3>
            <pre style={{ margin: 0, padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-glass)', borderRadius: '6px', overflowX: 'auto', fontFamily: 'monospace', fontSize: '0.85rem', color: '#818cf8', lineHeight: '1.5' }}>
              <code>{submission.sourceCode}</code>
            </pre>
          </div>

          {/* Compiler console */}
          {submission.compilerOutput && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1rem', color: 'var(--danger)' }}>
                <Terminal size={16} /> Compiler / Execution Diagnostics
              </h3>
              <pre style={{ margin: 0, padding: '1rem', background: '#1c1917', border: '1px solid var(--border-glass)', borderRadius: '6px', overflowX: 'auto', fontFamily: 'monospace', fontSize: '0.85rem', color: '#f87171', lineHeight: '1.4' }}>
                <code>{submission.compilerOutput}</code>
              </pre>
            </div>
          )}
        </div>

        {/* Right Side: Mock Grading Sandbox for Admin/Teacher */}
        {isAdmin && (
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
              <Play size={16} /> Mock Evaluation Sandbox
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: '1.4' }}>
              Since the Docker Sandbox is implemented in Phase 3, you can use this sandbox console to manually grade this student submission.
            </p>

            <form onSubmit={handleMockGrade} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select Verdict:</label>
                <select 
                  value={gradeVerdict}
                  onChange={(e) => setGradeVerdict(e.target.value)}
                  style={{ padding: '0.45rem 0.6rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.9rem' }}
                >
                  <option value="Accepted">Accepted (AC)</option>
                  <option value="WrongAnswer">Wrong Answer (WA)</option>
                  <option value="TimeLimitExceeded">Time Limit Exceeded (TLE)</option>
                  <option value="MemoryLimitExceeded">Memory Limit Exceeded (MLE)</option>
                  <option value="RuntimeError">Runtime Error (RTE)</option>
                  <option value="CompilationError">Compilation Error (CTE)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Score (0-100):</label>
                  <input 
                    type="number" 
                    value={gradeScore} 
                    onChange={(e) => setGradeScore(Number(e.target.value))}
                    min="0" 
                    max="100"
                    style={{ width: '100%', padding: '0.45rem 0.6rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.9rem' }}
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Time (ms):</label>
                  <input 
                    type="number" 
                    value={gradeTime} 
                    onChange={(e) => setGradeTime(Number(e.target.value))}
                    style={{ width: '100%', padding: '0.45rem 0.6rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Memory Used (KB):</label>
                <input 
                  type="number" 
                  value={gradeMemory} 
                  onChange={(e) => setGradeMemory(Number(e.target.value))}
                  style={{ width: '100%', padding: '0.45rem 0.6rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Diagnostics / Compiler output (optional):</label>
                <textarea 
                  value={compilerOutput} 
                  onChange={(e) => setCompilerOutput(e.target.value)}
                  placeholder="e.g. error: expected ';' before 'return'"
                  style={{ width: '100%', padding: '0.45rem 0.6rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.85rem', minHeight: '60px', resize: 'vertical' }}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.6rem 1rem', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                disabled={grading}
              >
                <Activity size={16} /> {grading ? 'Submitting Grade...' : 'Broadcast Verdict'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default SubmissionsPage;
