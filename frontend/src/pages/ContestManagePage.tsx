import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import contestService, { type CreateContestRequest } from '../services/contestService';
import { ArrowLeft, Save, Trophy, Calendar, Clock, ToggleLeft } from 'lucide-react';

export const ContestManagePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contestMode, setContestMode] = useState('ICPC');
  const [status, setStatus] = useState('Draft');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [freezeTime, setFreezeTime] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditMode && id) {
      const loadContest = async () => {
        try {
          const contest = await contestService.getContest(id);
          setTitle(contest.title);
          setDescription(contest.description || '');
          setContestMode(contest.contestMode);
          setStatus(contest.status);
          
          // Format ISO time strings for datetime-local input fields (YYYY-MM-DDTHH:MM)
          const formatTime = (isoString?: string) => {
            if (!isoString) return '';
            const d = new Date(isoString);
            const pad = (n: number) => n.toString().padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
          };

          setStartTime(formatTime(contest.startTime));
          setEndTime(formatTime(contest.endTime));
          if (contest.freezeTime) {
            setFreezeTime(formatTime(contest.freezeTime));
          }
        } catch (err: any) {
          setError('Failed to load contest data.');
        } finally {
          setLoading(false);
        }
      };
      loadContest();
    }
  }, [id, isEditMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    const requestData: CreateContestRequest = {
      title,
      description: description || undefined,
      contestMode,
      status,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      freezeTime: freezeTime ? new Date(freezeTime).toISOString() : undefined,
      isPublic
    };

    try {
      if (isEditMode && id) {
        await contestService.updateContest(id, requestData);
        alert('Contest updated successfully!');
      } else {
        await contestService.createContest(requestData);
        alert('Contest created successfully!');
      }
      navigate('/contests');
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred while saving contest.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading contest parameters...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      {/* Back link */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/contests" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <ArrowLeft size={14} /> Back to Contests
        </Link>
        <h1 className="page-title">{isEditMode ? 'Modify Contest Settings' : 'Initialize New Contest'}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Configure grading behaviors, scheduling intervals, and participant accessibility
        </p>
      </div>

      {error && (
        <div className="glass-panel" style={{ padding: '1rem', borderLeft: '4px solid var(--danger)', marginBottom: '1.5rem', color: 'var(--danger)', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        {/* Title */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>Contest Title</label>
          <input 
            type="text" 
            placeholder="e.g. ACM-ICPC Thailand Central Qualifier 2026" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
            required
          />
        </div>

        {/* Description */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>Contest Instructions (Markdown / Plain Text)</label>
          <textarea 
            placeholder="Write details, scoring rules, or requirements here..." 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)', minHeight: '100px', resize: 'vertical' }}
          />
        </div>

        {/* Mode & Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Trophy size={14} /> Evaluation Mode
            </label>
            <select 
              value={contestMode} 
              onChange={(e) => setContestMode(e.target.value)}
              style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
            >
              <option value="ICPC">ICPC (Penalty, Binary AC/WA)</option>
              <option value="IOI">IOI (Partial Scores, Subtasks)</option>
              <option value="School">School (Simple Summed Points)</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>Workflow Status</label>
            <select 
              value={status} 
              onChange={(e) => setStatus(e.target.value)}
              style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
            >
              <option value="Draft">Draft (Admin hidden)</option>
              <option value="Active">Active (Scheduled)</option>
              <option value="Running">Running (Live contest)</option>
              <option value="Paused">Paused</option>
              <option value="Finished">Finished</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Times */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Calendar size={14} /> Start Date & Time
            </label>
            <input 
              type="datetime-local" 
              value={startTime} 
              onChange={(e) => setStartTime(e.target.value)}
              style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Clock size={14} /> End Date & Time
            </label>
            <input 
              type="datetime-local" 
              value={endTime} 
              onChange={(e) => setEndTime(e.target.value)}
              style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', alignItems: 'center' }}>
          {/* Scoreboard Freeze Time */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>Scoreboard Freeze Time (Optional)</label>
            <input 
              type="datetime-local" 
              value={freezeTime} 
              onChange={(e) => setFreezeTime(e.target.value)}
              style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'var(--text-main)' }}
            />
          </div>

          {/* Visibility Toggle */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ToggleLeft size={14} /> Visibility Status
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.6rem 0.8rem', border: '1px solid var(--border-glass)', borderRadius: '6px', background: 'var(--bg-glass)' }}>
              <input 
                type="checkbox" 
                checked={isPublic} 
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {isPublic ? 'Public Arena (visible to all students)' : 'Private Arena (accessible by link only)'}
              </span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%', padding: '0.75rem', marginTop: '0.75rem', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
          disabled={saving}
        >
          <Save size={16} /> {saving ? 'Saving configurations...' : 'Save Contest Parameters'}
        </button>

      </form>
    </div>
  );
};

export default ContestManagePage;
