import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import problemService, { type ProblemDto } from '../services/problemService';
import submissionService, { type SubmissionListDto } from '../services/submissionService';
import { useSignalR } from '../hooks/useSignalR';
import { 
  ArrowLeft,
  Clock,
  Cpu,
  Trophy,
  FileText,
  Code2,
  Play,
  Send,
  History,
  Info,
  Terminal,
  Download
} from 'lucide-react';

export const ProblemPage: React.FC = () => {
  const { contestId, problemId } = useParams<{ contestId: string, problemId: string }>();
  const navigate = useNavigate();

  const [problem, setProblem] = useState<ProblemDto | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionListDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // SignalR live verdict updates
  const { isConnected, lastVerdict } = useSignalR(contestId);

  // Submit form state
  const [language, setLanguage] = useState('CPP');
  const [sourceCode, setSourceCode] = useState('');

  const fetchProblemData = async () => {
    if (!contestId || !problemId) return;
    try {
      const probData = await problemService.getProblem(contestId, problemId);
      setProblem(probData);

      const subData = await submissionService.getSubmissions(contestId);
      // Filter submissions for this problem specifically
      setSubmissions(subData.filter(s => s.problemId === problemId));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load problem.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblemData();
  }, [contestId, problemId]);

  // Refresh submissions when a verdict comes in via SignalR
  useEffect(() => {
    if (lastVerdict) {
      const fetchSubmissionsOnly = async () => {
        try {
          const subData = await submissionService.getSubmissions(contestId!);
          setSubmissions(subData.filter(s => s.problemId === problemId));
        } catch {}
      };
      fetchSubmissionsOnly();
    }
  }, [lastVerdict, contestId, problemId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestId || !problemId || !sourceCode || submitting) return;
    setSubmitting(true);
    try {
      const created = await submissionService.submit(contestId, {
        problemId,
        language,
        sourceCode
      });
      setSourceCode('');
      // Redirect to submissions table or refresh
      fetchProblemData();
      alert('Code submitted successfully! Wait for evaluation.');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit code.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading problem statement...</p>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Problem Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Problem details could not be found.'}</p>
        <Link to={`/contests/${contestId}`} className="btn btn-primary">
          Back to Contest
        </Link>
      </div>
    );
  }

  const getVerdictBadge = (verdict: string) => {
    switch (verdict) {
      case 'Accepted':
        return <span className="badge badge-success">Accepted</span>;
      case 'Pending':
        return <span className="badge badge-warning">Pending</span>;
      default:
        return <span className="badge badge-danger">{verdict}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 100px)' }}>
      {/* Top Breadcrumb */}
      <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-glass)', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to={`/contests/${contestId}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>
          <ArrowLeft size={14} /> Back to Contest Dashboard
        </Link>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Problem {problem.shortName}: <span style={{ color: 'var(--text-main)' }}>{problem.title}</span>
        </h2>
      </div>

      {/* Split Screen Workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        {/* Left Side: Statement PDF or HTML */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', paddingRight: '0.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
            
            {/* Title & Limits */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
              <div>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  {problem.shortName}. {problem.title}
                </h1>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={12} /> Limit: {problem.timeLimitMs}ms</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Cpu size={12} /> Limit: {Math.round(problem.memoryLimitKb / 1024)}MB</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Trophy size={12} /> Max: {problem.maxScore} pts</span>
                </div>
              </div>
            </div>

            {/* Statement Content */}
            <div style={{ flex: 1, fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
              {problem.statementHtml ? (
                <div 
                  dangerouslySetInnerHTML={{ __html: problem.statementHtml }} 
                  style={{ whiteSpace: 'pre-wrap' }}
                />
              ) : (
                <div style={{ padding: '2rem 1rem', textAlign: 'center' }}>
                  <FileText size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.4 }} />
                  <p>Statement description is not set in HTML format.</p>
                </div>
              )}

              {problem.statementPdfPath && (
                <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(99, 102, 241, 0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileText size={20} style={{ color: 'var(--accent)' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Official PDF Statement</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Full problem description & illustrations</div>
                    </div>
                  </div>
                  <a 
                    href={`http://localhost:5000/api/contests/${contestId}/problems/${problemId}/pdf`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <Download size={14} /> Download PDF
                  </a>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Side: Code Editor & Submission History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', paddingRight: '0.5rem' }}>
          
          {/* Editor Card */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
              <Code2 size={16} /> Source Code Editor
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Programming Language:</span>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  style={{ padding: '0.35rem 0.75rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 500 }}
                >
                  <option value="CPP">C++ (GCC 11)</option>
                  <option value="C">C (GCC 11)</option>
                  <option value="Python">Python 3.10</option>
                  <option value="Java">Java 17 (OpenJDK)</option>
                  <option value="CSharp">C# 8 (.NET 8)</option>
                </select>
              </div>

              {/* Textarea Codebox */}
              <div style={{ border: '1px solid var(--border-glass)', borderRadius: '6px', overflow: 'hidden' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Terminal size={12} /> text_editor.src
                </div>
                <textarea
                  value={sourceCode}
                  onChange={(e) => setSourceCode(e.target.value)}
                  placeholder="// Paste your code here..."
                  style={{ width: '100%', height: '240px', padding: '0.75rem', background: 'rgba(0, 0, 0, 0.2)', border: 'none', color: '#818cf8', fontFamily: 'monospace', fontSize: '0.85rem', outline: 'none', resize: 'vertical' }}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.6rem 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}
                disabled={submitting}
              >
                <Send size={16} /> {submitting ? 'Sending...' : 'Submit Code'}
              </button>
            </form>
          </div>

          {/* Submission history for this problem */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <History size={14} /> My Submissions ({submissions.length})
            </h4>

            {submissions.length === 0 ? (
              <div style={{ padding: '1rem', textShadow: 'none', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                You haven't submitted any code for this problem yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxH: '180px', overflowY: 'auto' }}>
                {submissions.map((sub) => (
                  <div 
                    key={sub.id} 
                    style={{ padding: '0.5rem 0.75rem', border: '1px solid var(--border-glass)', borderRadius: '6px', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}
                  >
                    <div>
                      <Link to={`/submissions/${sub.id}`} style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
                        {sub.id.substring(0, 8)}
                      </Link>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginLeft: '0.5rem' }}>
                        {new Date(sub.submittedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span>Score: <strong>{sub.score}</strong></span>
                      {getVerdictBadge(sub.verdict)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProblemPage;
