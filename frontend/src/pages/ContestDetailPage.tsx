import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import contestService, { type ContestDto, type AnnouncementDto, type ClarificationDto } from '../services/contestService';
import problemService, { type ProblemDto } from '../services/problemService';
import submissionService, { type SubmissionListDto } from '../services/submissionService';
import { useSignalR } from '../hooks/useSignalR';
import { 
  Trophy, 
  Calendar, 
  Clock, 
  BookOpen, 
  Megaphone, 
  HelpCircle, 
  History, 
  Plus, 
  Lock,
  ArrowLeft,
  Send,
  MessageSquare,
  MessageCircle,
  FileCode,
  AlertTriangle,
  Wifi
} from 'lucide-react';

export const ContestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [contest, setContest] = useState<ContestDto | null>(null);
  const [problems, setProblems] = useState<ProblemDto[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [clarifications, setClarifications] = useState<ClarificationDto[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionListDto[]>([]);
  
  const [activeTab, setActiveTab] = useState<'problems' | 'announcements' | 'clarifications' | 'submissions'>('problems');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Forms
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [clarificationQuestion, setClarificationQuestion] = useState('');
  const [clarificationProblemId, setClarificationProblemId] = useState('');
  const [answerText, setAnswerText] = useState<{ [key: string]: string }>({});
  const [answerPublic, setAnswerPublic] = useState<{ [key: string]: boolean }>({});

  const isAdmin = user?.role === 'SuperAdmin' || user?.role === 'Admin' || user?.role === 'Teacher';

  // SignalR live verdict updates
  const { isConnected, lastVerdict } = useSignalR(id);

  const fetchSubmissions = useCallback(async () => {
    if (!id) return;
    try {
      const data = await submissionService.getSubmissions(id);
      setSubmissions(data);
    } catch {}
  }, [id]);

  // Refresh submissions when a verdict comes in
  useEffect(() => {
    if (lastVerdict) fetchSubmissions();
  }, [lastVerdict, fetchSubmissions]);

  const fetchContestData = async () => {
    if (!id) return;
    try {
      setError(null);
      const contestData = await contestService.getContest(id);
      setContest(contestData);

      // Problems
      const problemData = await problemService.getProblems(id);
      setProblems(problemData);

      // Announcements
      const announcementData = await contestService.getAnnouncements(id);
      setAnnouncements(announcementData);

      // Clarifications
      const clarificationData = await contestService.getClarifications(id);
      setClarifications(clarificationData);

      // Submissions
      const submissionData = await submissionService.getSubmissions(id);
      setSubmissions(submissionData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load contest details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContestData();
    // Poll announcements every 30 seconds
    const interval = setInterval(() => {
      if (id) {
        contestService.getAnnouncements(id).then(setAnnouncements).catch(console.error);
        contestService.getClarifications(id).then(setClarifications).catch(console.error);
        submissionService.getSubmissions(id).then(setSubmissions).catch(console.error);
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [id]);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !announcementTitle || !announcementContent) return;
    try {
      await contestService.createAnnouncement(id, {
        title: announcementTitle,
        content: announcementContent
      });
      setAnnouncementTitle('');
      setAnnouncementContent('');
      const announcementData = await contestService.getAnnouncements(id);
      setAnnouncements(announcementData);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create announcement.');
    }
  };

  const handleDeleteAnnouncement = async (announcementId: string) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await contestService.deleteAnnouncement(announcementId);
      setAnnouncements(announcements.filter(a => a.id !== announcementId));
    } catch (err: any) {
      alert('Failed to delete announcement.');
    }
  };

  const handleAskClarification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !clarificationQuestion) return;
    try {
      await contestService.askClarification(id, {
        problemId: clarificationProblemId || undefined,
        question: clarificationQuestion
      });
      setClarificationQuestion('');
      setClarificationProblemId('');
      const clarificationData = await contestService.getClarifications(id);
      setClarifications(clarificationData);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to ask question.');
    }
  };

  const handleAnswerClarification = async (clarificationId: string) => {
    const ans = answerText[clarificationId];
    if (!ans) return;
    try {
      await contestService.answerClarification(clarificationId, {
        answer: ans,
        isPublic: answerPublic[clarificationId] || false
      });
      setAnswerText({ ...answerText, [clarificationId]: '' });
      if (id) {
        const clarificationData = await contestService.getClarifications(id);
        setClarifications(clarificationData);
      }
    } catch (err: any) {
      alert('Failed to submit answer.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading contest details...</p>
      </div>
    );
  }

  if (error || !contest) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ color: 'var(--danger)', marginBottom: '1rem' }} />
        <h3>Contest Error</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Contest not found.'}</p>
        <Link to="/contests" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft size={16} /> Back to Contests
        </Link>
      </div>
    );
  }

  const getContestDuration = () => {
    const diff = new Date(contest.endTime).getTime() - new Date(contest.startTime).getTime();
    const hours = Math.floor(diff / 3600000);
    const mins = Math.round((diff % 3600000) / 60000);
    return `${hours}h ${mins}m`;
  };

  const getVerdictStyle = (verdict: string) => {
    switch (verdict) {
      case 'Accepted': return { color: 'var(--success)', fontWeight: 600 };
      case 'Pending': return { color: 'var(--warning)', fontWeight: 500 };
      case 'WrongAnswer': return { color: 'var(--danger)', fontWeight: 500 };
      default: return { color: 'var(--danger)', fontWeight: 500 };
    }
  };

  return (
    <div>
      {/* Header and navigation */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/contests" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={14} /> Back to Contests list
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">{contest.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Mode: <strong style={{ color: 'var(--accent)' }}>{contest.contestMode}</strong> | Status: <strong style={{ color: 'var(--success)' }}>{contest.status}</strong>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', padding: '0.3rem 0.7rem', borderRadius: '999px', background: isConnected ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)', color: isConnected ? 'var(--success)' : 'var(--text-muted)' }}>
              <Wifi size={12} /> {isConnected ? 'Live' : 'Offline'}
            </div>
            <Link to={`/contests/${id}/scoreboard`} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
              <Trophy size={16} /> Scoreboard
            </Link>
            {isAdmin && (
              <Link to={`/admin/problems/${id}`} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={16} /> Manage Problems
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Overview stats */}
      <div className="stat-grid" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel stat-card">
          <div className="stat-icon"><Trophy size={18} /></div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CONTEST MODE</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{contest.contestMode} Scoring</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.12)', color: 'var(--accent)' }}><Clock size={18} /></div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>DURATION</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{getContestDuration()}</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)' }}><Calendar size={18} /></div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>START TIME</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{new Date(contest.startTime).toLocaleString()}</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)' }}><Calendar size={18} /></div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>END TIME</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{new Date(contest.endTime).toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-glass)', marginBottom: '1.5rem', overflowX: 'auto', gap: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('problems')} 
          style={{ padding: '0.75rem 1.25rem', background: 'none', border: 'none', borderBottom: activeTab === 'problems' ? '2px solid var(--accent)' : 'none', color: activeTab === 'problems' ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: activeTab === 'problems' ? 600 : 400, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
        >
          <BookOpen size={16} /> Problems ({problems.length})
        </button>
        <button 
          onClick={() => setActiveTab('announcements')} 
          style={{ padding: '0.75rem 1.25rem', background: 'none', border: 'none', borderBottom: activeTab === 'announcements' ? '2px solid var(--accent)' : 'none', color: activeTab === 'announcements' ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: activeTab === 'announcements' ? 600 : 400, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
        >
          <Megaphone size={16} /> Announcements ({announcements.length})
        </button>
        <button 
          onClick={() => setActiveTab('clarifications')} 
          style={{ padding: '0.75rem 1.25rem', background: 'none', border: 'none', borderBottom: activeTab === 'clarifications' ? '2px solid var(--accent)' : 'none', color: activeTab === 'clarifications' ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: activeTab === 'clarifications' ? 600 : 400, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
        >
          <HelpCircle size={16} /> Clarifications ({clarifications.length})
        </button>
        <button 
          onClick={() => setActiveTab('submissions')} 
          style={{ padding: '0.75rem 1.25rem', background: 'none', border: 'none', borderBottom: activeTab === 'submissions' ? '2px solid var(--accent)' : 'none', color: activeTab === 'submissions' ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: activeTab === 'submissions' ? 600 : 400, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
        >
          <History size={16} /> Submissions ({submissions.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'problems' && (
          <div>
            {problems.length === 0 ? (
              <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                <Lock size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <h3>No Problems Assigned</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Problems will be released once the contest has started.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {problems.map((problem) => (
                  <Link 
                    key={problem.id} 
                    to={`/contests/${id}/problems/${problem.id}`}
                    className="glass-panel hover-card" 
                    style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', transition: 'all 0.2s' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <div style={{ height: '40px', width: '40px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 700, fontSize: '1.1rem' }}>
                        {problem.shortName}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{problem.title}</h4>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <span>Time Limit: {problem.timeLimitMs} ms</span>
                          <span>•</span>
                          <span>Memory Limit: {Math.round(problem.memoryLimitKb / 1024)} MB</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className="badge badge-active" style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}>
                        {problem.maxScore} pts
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'announcements' && (
          <div>
            {/* Create Announcement Form */}
            {isAdmin && (
              <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem' }}>
                  <Megaphone size={16} /> Broadcast New Announcement
                </h4>
                <form onSubmit={handleCreateAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input 
                    type="text" 
                    placeholder="Announcement Title" 
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                    style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
                    required
                  />
                  <textarea 
                    placeholder="Write announcement details here..." 
                    value={announcementContent}
                    onChange={(e) => setAnnouncementContent(e.target.value)}
                    style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)', minHeight: '80px', resize: 'vertical' }}
                    required
                  />
                  <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.2rem' }}>
                    <Send size={14} /> Broadcast
                  </button>
                </form>
              </div>
            )}

            {announcements.length === 0 ? (
              <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No announcements broadcasted yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {announcements.map((ann) => (
                  <div key={ann.id} className="glass-panel" style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1.05rem' }}>{ann.title}</h4>
                      {isAdmin && (
                        <button onClick={() => handleDeleteAnnouncement(ann.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '0.8rem', cursor: 'pointer' }}>
                          Delete
                        </button>
                      )}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5', whiteSpace: 'pre-wrap', marginBottom: '0.75rem' }}>
                      {ann.content}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-glass)', paddingTop: '0.5rem' }}>
                      <span>Posted by: {ann.creatorName}</span>
                      <span>{new Date(ann.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'clarifications' && (
          <div>
            {/* Ask clarification form */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem' }}>
                <HelpCircle size={16} /> Request Clarification
              </h4>
              <form onSubmit={handleAskClarification} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <select 
                    value={clarificationProblemId} 
                    onChange={(e) => setClarificationProblemId(e.target.value)}
                    style={{ flex: '1', minWidth: '150px', padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
                  >
                    <option value="">General / Contest-wide</option>
                    {problems.map(p => (
                      <option key={p.id} value={p.id}>Problem {p.shortName}: {p.title}</option>
                    ))}
                  </select>
                </div>
                <textarea 
                  placeholder="Type your question here clearly..." 
                  value={clarificationQuestion}
                  onChange={(e) => setClarificationQuestion(e.target.value)}
                  style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)', minHeight: '80px', resize: 'vertical' }}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.2rem' }}>
                  <Send size={14} /> Submit Question
                </button>
              </form>
            </div>

            {/* Clarification List */}
            {clarifications.length === 0 ? (
              <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No clarifications requested or answered yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {clarifications.map((cl) => (
                  <div key={cl.id} className="glass-panel" style={{ padding: '1.25rem 1.5rem', borderLeft: cl.answer ? '4px solid var(--success)' : '4px solid var(--warning)' }}>
                    {/* Header info */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      <span>
                        Question by <strong>{cl.username}</strong> 
                        {cl.problemShortName && ` for Problem ${cl.problemShortName}`}
                      </span>
                      <span>{new Date(cl.createdAt).toLocaleString()}</span>
                    </div>

                    {/* Question body */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--warning)', fontWeight: 700 }}>Q:</span>
                      <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 500 }}>{cl.question}</p>
                    </div>

                    {/* Answer body */}
                    {cl.answer ? (
                      <div style={{ background: 'rgba(16, 185, 129, 0.04)', padding: '0.75rem 1rem', borderRadius: '6px', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <span style={{ color: 'var(--success)', fontWeight: 700 }}>A:</span>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{cl.answer}</p>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(16, 185, 129, 0.1)', marginTop: '0.5rem', paddingTop: '0.25rem' }}>
                          <span>Answered by: {cl.answeredByName} {cl.isPublic && <strong style={{ color: 'var(--accent)' }}>(Broadcasted Publicly)</strong>}</span>
                          <span>{cl.answeredAt && new Date(cl.answeredAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        {isAdmin ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem', background: 'rgba(255, 255, 255, 0.02)', padding: '0.75rem', borderRadius: '6px' }}>
                            <textarea 
                              placeholder="Write reply/answer here..." 
                              value={answerText[cl.id] || ''}
                              onChange={(e) => setAnswerText({ ...answerText, [cl.id]: e.target.value })}
                              style={{ width: '100%', padding: '0.4rem 0.6rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.85rem' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                                <input 
                                  type="checkbox" 
                                  checked={answerPublic[cl.id] || false}
                                  onChange={(e) => setAnswerPublic({ ...answerPublic, [cl.id]: e.target.checked })}
                                />
                                Broadcast to all participants (Public)
                              </label>
                              <button onClick={() => handleAnswerClarification(cl.id)} className="btn btn-primary" style={{ padding: '0.3rem 1rem', fontSize: '0.8rem' }}>
                                Submit Answer
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Clock size={12} /> Pending answer from contest administrators...
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="glass-panel" style={{ padding: '1rem', overflowX: 'auto' }}>
            {submissions.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No code submissions sent yet.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>ID</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>Problem</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>User</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>Lang</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>Verdict</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>Score</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>Time</th>
                    <th style={{ padding: '0.75rem 0.5rem', color: 'var(--text-muted)' }}>Submitted At</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)' }}>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <Link to={`/submissions/${sub.id}`} style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'none' }}>
                          {sub.id.substring(0, 8)}
                        </Link>
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <span style={{ fontWeight: 600 }}>{sub.problemShortName}</span> - {sub.problemTitle}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>{sub.username}</td>
                      <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.8rem' }}><span className="badge badge-muted">{sub.language}</span></td>
                      <td style={{ padding: '0.75rem 0.5rem', ...getVerdictStyle(sub.verdict) }}>{sub.verdict}</td>
                      <td style={{ padding: '0.75rem 0.5rem' }}><strong>{sub.score}</strong></td>
                      <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {sub.executionTimeMs !== undefined ? `${sub.executionTimeMs} ms` : '—'}
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {new Date(sub.submittedAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContestDetailPage;
