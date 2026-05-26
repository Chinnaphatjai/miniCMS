import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import contestService, { type ContestDto } from '../services/contestService';
import problemService, { type ProblemDto, type TestcaseDto } from '../services/problemService';
import { 
  ArrowLeft, 
  Plus, 
  Trash, 
  Upload, 
  FileText, 
  Sliders, 
  FileCode,
  ShieldAlert,
  ChevronRight,
  Info,
  Layers,
  Sparkles
} from 'lucide-react';

export const ProblemManagePage: React.FC = () => {
  const { contestId } = useParams<{ contestId: string }>();
  const [contest, setContest] = useState<ContestDto | null>(null);
  const [problems, setProblems] = useState<ProblemDto[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<ProblemDto | null>(null);
  const [testcases, setTestcases] = useState<TestcaseDto[]>([]);

  // Problem creation form
  const [title, setTitle] = useState('');
  const [shortName, setShortName] = useState('');
  const [statementHtml, setStatementHtml] = useState('');
  const [timeLimitMs, setTimeLimitMs] = useState(1000);
  const [memoryLimitKb, setMemoryLimitKb] = useState(262144);
  const [maxScore, setMaxScore] = useState(100);
  const [sortOrder, setSortOrder] = useState(0);

  // File uploads
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [tcInputFile, setTcInputFile] = useState<File | null>(null);
  const [tcOutputFile, setTcOutputFile] = useState<File | null>(null);
  const [tcIsSample, setTcIsSample] = useState(false);
  const [tcPoints, setTcPoints] = useState(10);
  const [tcSortOrder, setTcSortOrder] = useState(0);

  const [loading, setLoading] = useState(true);
  const [savingProblem, setSavingProblem] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingTc, setUploadingTc] = useState(false);

  const loadData = async () => {
    if (!contestId) return;
    try {
      const contestData = await contestService.getContest(contestId);
      setContest(contestData);
      const problemsData = await problemService.getProblems(contestId);
      setProblems(problemsData);

      if (selectedProblem) {
        // Refresh selected problem testcases
        const tcData = await problemService.getTestcases(selectedProblem.id);
        setTestcases(tcData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [contestId]);

  const handleSelectProblem = async (problem: ProblemDto) => {
    setSelectedProblem(problem);
    try {
      const tcData = await problemService.getTestcases(problem.id);
      setTestcases(tcData);
    } catch (err) {
      alert('Failed to load testcases.');
    }
  };

  const handleCreateProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestId || savingProblem) return;
    setSavingProblem(true);
    try {
      const created = await problemService.createProblem(contestId, {
        title,
        shortName,
        statementHtml: statementHtml || undefined,
        timeLimitMs,
        memoryLimitKb,
        maxScore,
        sortOrder
      });
      setTitle('');
      setShortName('');
      setStatementHtml('');
      setTimeLimitMs(1000);
      setMemoryLimitKb(262144);
      setMaxScore(100);
      setSortOrder(0);
      loadData();
      alert('Problem created successfully!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create problem.');
    } finally {
      setSavingProblem(false);
    }
  };

  const handleDeleteProblem = async (id: string) => {
    if (!contestId || !window.confirm('Delete this problem? This will delete all its testcases and submissions!')) return;
    try {
      await problemService.deleteProblem(contestId, id);
      if (selectedProblem?.id === id) {
        setSelectedProblem(null);
        setTestcases([]);
      }
      loadData();
    } catch (err) {
      alert('Failed to delete problem.');
    }
  };

  const handleUploadPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestId || !selectedProblem || !pdfFile || uploadingPdf) return;
    setUploadingPdf(true);
    try {
      await problemService.uploadPdf(contestId, selectedProblem.id, pdfFile);
      setPdfFile(null);
      loadData();
      alert('Statement PDF uploaded successfully!');
    } catch (err) {
      alert('Failed to upload PDF statement.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleAddTestcase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProblem || !tcInputFile || !tcOutputFile || uploadingTc) return;
    setUploadingTc(true);
    try {
      await problemService.addTestcase(
        selectedProblem.id,
        tcInputFile,
        tcOutputFile,
        tcIsSample,
        tcSortOrder,
        tcPoints
      );
      setTcInputFile(null);
      setTcOutputFile(null);
      setTcIsSample(false);
      setTcSortOrder(tcSortOrder + 1);
      
      const tcData = await problemService.getTestcases(selectedProblem.id);
      setTestcases(tcData);
      loadData(); // To update testcaseCount
      alert('Testcase added successfully!');
    } catch (err) {
      alert('Failed to upload testcase files.');
    } finally {
      setUploadingTc(false);
    }
  };

  const handleDeleteTestcase = async (id: string) => {
    if (!selectedProblem || !window.confirm('Delete this testcase?')) return;
    try {
      await problemService.deleteTestcase(selectedProblem.id, id);
      setTestcases(testcases.filter(t => t.id !== id));
      loadData(); // To update testcaseCount
    } catch (err) {
      alert('Failed to delete testcase.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading problems arena...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header and back nav */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={`/contests/${contestId}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', textDecoration: 'none' }}>
          <ArrowLeft size={14} /> Back to Contest detail
        </Link>
        <h1 className="page-title">Problems & Testcases Studio</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Contest: <strong style={{ color: 'var(--text-main)' }}>{contest?.title}</strong>
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '4fr 5fr', gap: '1.5rem', alignItems: 'flex-start' }}>
        
        {/* Left Side: Problem List & Problem Creation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Problems List */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={16} /> Contest Problems ({problems.length})
            </h3>
            
            {problems.length === 0 ? (
              <div style={{ padding: '1.5rem 0', textShadow: 'none', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No problems assigned yet. Initialize a new problem below.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {problems.map((prob) => (
                  <div 
                    key={prob.id}
                    onClick={() => handleSelectProblem(prob)}
                    className="glass-panel"
                    style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', border: selectedProblem?.id === prob.id ? '1px solid var(--accent)' : '1px solid var(--border-glass)', background: selectedProblem?.id === prob.id ? 'rgba(99, 102, 241, 0.05)' : 'rgba(255,255,255,0.01)', transition: 'all 0.15s' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>{prob.shortName}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{prob.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {prob.testcaseCount} Testcases | {prob.maxScore} pts
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteProblem(prob.id); }} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}>
                        <Trash size={14} />
                      </button>
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Create Problem Card */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} /> Create Contest Problem
            </h3>

            <form onSubmit={handleCreateProblem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ID / Tag</label>
                  <input type="text" placeholder="e.g. A" value={shortName} onChange={(e) => setShortName(e.target.value)} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', textAlign: 'center' }} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Problem Title</label>
                  <input type="text" placeholder="e.g. Inversion Counting" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)' }} required />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Problem Description (HTML Format)</label>
                <textarea placeholder="<p>Given an array of size N...</p>" value={statementHtml} onChange={(e) => setStatementHtml(e.target.value)} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', minHeight: '80px', resize: 'vertical' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Time Limit (ms)</label>
                  <input type="number" value={timeLimitMs} onChange={(e) => setTimeLimitMs(Number(e.target.value))} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)' }} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Memory Limit (KB)</label>
                  <input type="number" value={memoryLimitKb} onChange={(e) => setMemoryLimitKb(Number(e.target.value))} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)' }} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Max Score (IOI)</label>
                  <input type="number" value={maxScore} onChange={(e) => setMaxScore(Number(e.target.value))} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)' }} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Display Sort Order</label>
                  <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} style={{ padding: '0.45rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)' }} required />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', padding: '0.5rem' }} disabled={savingProblem}>
                <Plus size={16} /> Create Task
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Selected Problem Management (PDF Statement & Testcases) */}
        <div>
          {selectedProblem ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* PDF Statement Uploader */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={16} /> Problem Statement PDF
                </h3>

                <form onSubmit={handleUploadPdf} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input 
                    type="file" 
                    accept=".pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    style={{ flex: 1, color: 'var(--text-secondary)', fontSize: '0.85rem' }}
                    required
                  />
                  <button type="submit" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.45rem 1rem' }} disabled={uploadingPdf}>
                    <Upload size={14} /> {uploadingPdf ? 'Uploading...' : 'Upload PDF'}
                  </button>
                </form>
                {selectedProblem.statementPdfPath && (
                  <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--success)' }}>
                    ✓ Current PDF uploaded: {selectedProblem.statementPdfPath}
                  </p>
                )}
              </div>

              {/* Testcases Manager */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sliders size={16} /> Manage Testcases
                </h3>

                {/* Add Testcase Form */}
                <form onSubmit={handleAddTestcase} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', padding: '1rem', border: '1px dashed var(--border-glass)', borderRadius: '6px' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Add New Testcase Files</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Input File (.in)</label>
                      <input type="file" onChange={(e) => setTcInputFile(e.target.files?.[0] || null)} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} required />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expected Output (.out)</label>
                      <input type="file" onChange={(e) => setTcOutputFile(e.target.files?.[0] || null)} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} required />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', alignItems: 'center', marginTop: '0.25rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Points</label>
                      <input type="number" value={tcPoints} onChange={(e) => setTcPoints(Number(e.target.value))} style={{ padding: '0.35rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.85rem' }} required />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Order</label>
                      <input type="number" value={tcSortOrder} onChange={(e) => setTcSortOrder(Number(e.target.value))} style={{ padding: '0.35rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '4px', color: 'var(--text-main)', fontSize: '0.85rem' }} required />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-secondary)', marginTop: '1.25rem' }}>
                      <input type="checkbox" checked={tcIsSample} onChange={(e) => setTcIsSample(e.target.checked)} />
                      Is Sample Case
                    </label>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ padding: '0.45rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.25rem' }} disabled={uploadingTc}>
                    <Plus size={14} /> {uploadingTc ? 'Uploading Files...' : 'Upload Testcase'}
                  </button>
                </form>

                {/* Existing testcases list */}
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Existing Testcases ({testcases.length})</h4>
                {testcases.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No testcases configured for this problem yet. Submissions will throw System Error.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '220px', overflowY: 'auto' }}>
                    {testcases.map((t) => (
                      <div 
                        key={t.id}
                        style={{ padding: '0.5rem 0.75rem', border: '1px solid var(--border-glass)', borderRadius: '6px', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}
                      >
                        <div>
                          <strong>Order #{t.sortOrder}</strong> {t.isSample && <span className="badge badge-active" style={{ fontSize: '0.6rem', padding: '0.1rem 0.3rem', marginLeft: '0.25rem' }}>Sample</span>}
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Points: {t.points} | ID: {t.id.substring(0, 8)}</div>
                        </div>
                        <button onClick={() => handleDeleteTestcase(t.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}>
                          <Trash size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

              </div>

            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Sparkles size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <h3>Select a Problem</h3>
              <p style={{ fontSize: '0.85rem' }}>Choose a problem from the left sidebar to configure its PDF statement and testcases.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProblemManagePage;
