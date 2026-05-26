import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, Crown, Minus, CheckCircle, XCircle, Clock, Snowflake, Wifi, WifiOff, RefreshCw, ArrowLeft } from 'lucide-react';
import { scoreboardService, type ScoreboardDto, type ScoreboardEntryDto } from '../services/scoreboardService';
import { useSignalR } from '../hooks/useSignalR';

const getModeLabel = (mode: string) => {
  switch (mode) {
    case 'ICPC': return 'ICPC Mode';
    case 'IOI': return 'IOI Mode';
    case 'School': return 'School Mode';
    default: return mode;
  }
};

const getRankColor = (rank: number) => {
  if (rank === 1) return 'scoreboard-gold';
  if (rank === 2) return 'scoreboard-silver';
  if (rank === 3) return 'scoreboard-bronze';
  return '';
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <Crown size={16} style={{ color: '#fbbf24' }} />;
  if (rank === 2) return <Trophy size={16} style={{ color: '#94a3b8' }} />;
  if (rank === 3) return <Trophy size={16} style={{ color: '#b45309' }} />;
  return null;
};

const ProblemCell: React.FC<{
  result?: ScoreboardEntryDto['problems'][0];
  mode: string;
}> = ({ result, mode }) => {
  if (!result) {
    return <td className="scoreboard-cell scoreboard-cell--empty"><Minus size={12} /></td>;
  }

  const isAccepted = result.isAccepted;
  const hasAttempts = result.attempts > 0;

  if (!hasAttempts) {
    return <td className="scoreboard-cell scoreboard-cell--empty"><Minus size={12} /></td>;
  }

  if (mode === 'ICPC') {
    return (
      <td className={`scoreboard-cell ${isAccepted ? 'scoreboard-cell--ac' : 'scoreboard-cell--wa'}`}>
        {isAccepted ? (
          <span className="scoreboard-result">
            <CheckCircle size={12} />
            <span>+{result.attempts > 1 ? result.attempts - 1 : ''}</span>
            <span className="scoreboard-time">{result.penaltyMinutes}m</span>
          </span>
        ) : (
          <span className="scoreboard-result">
            <XCircle size={12} />
            <span>{result.attempts}</span>
          </span>
        )}
      </td>
    );
  }

  // IOI / School: show score
  return (
    <td className={`scoreboard-cell ${isAccepted ? 'scoreboard-cell--ac' : result.score > 0 ? 'scoreboard-cell--partial' : 'scoreboard-cell--wa'}`}>
      <span className="scoreboard-result">
        {isAccepted ? <CheckCircle size={12} /> : result.score > 0 ? <Clock size={12} /> : <XCircle size={12} />}
        <span>{result.score}pt</span>
      </span>
    </td>
  );
};

const ScoreboardPage: React.FC = () => {
  const { id: contestId } = useParams<{ id: string }>();
  const [scoreboard, setScoreboard] = useState<ScoreboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const { isConnected, lastVerdict } = useSignalR(contestId);

  const fetchScoreboard = useCallback(async () => {
    if (!contestId) return;
    try {
      const data = await scoreboardService.getScoreboard(contestId);
      setScoreboard(data);
      setLastRefresh(new Date());
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load scoreboard');
    } finally {
      setLoading(false);
    }
  }, [contestId]);

  // Initial load
  useEffect(() => {
    fetchScoreboard();
  }, [fetchScoreboard]);

  // Refresh when a new verdict comes in via SignalR
  useEffect(() => {
    if (lastVerdict) {
      fetchScoreboard();
    }
  }, [lastVerdict, fetchScoreboard]);

  // Auto-refresh every 30s as fallback
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isConnected) fetchScoreboard();
    }, 30000);
    return () => clearInterval(interval);
  }, [isConnected, fetchScoreboard]);

  if (loading) {
    return (
      <div className="scoreboard-page">
        <div className="scoreboard-loading">
          <div className="loading-spinner" />
          <span>Loading scoreboard...</span>
        </div>
      </div>
    );
  }

  if (error || !scoreboard) {
    return (
      <div className="scoreboard-page">
        <div className="scoreboard-error glass-panel">
          <XCircle size={48} style={{ color: 'var(--danger)' }} />
          <h2>Failed to load scoreboard</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchScoreboard}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  const problems = scoreboard.entries[0]?.problems ?? [];

  return (
    <div className="scoreboard-page">
      {/* Header */}
      <div className="scoreboard-header glass-panel">
        <div className="scoreboard-header-left">
          <Link to={`/contests/${contestId}`} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
            <ArrowLeft size={16} /> Back
          </Link>
          <div>
            <h1 className="scoreboard-title">
              <Trophy size={24} style={{ color: 'var(--warning)' }} />
              Live Scoreboard
            </h1>
            <p className="scoreboard-subtitle">
              {getModeLabel(scoreboard.mode)}
              {scoreboard.isFrozen && (
                <span className="scoreboard-frozen-badge">
                  <Snowflake size={12} /> Frozen
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="scoreboard-header-right">
          <div className={`scoreboard-live-indicator ${isConnected ? 'scoreboard-live-indicator--connected' : ''}`}>
            {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span>{isConnected ? 'Live' : 'Offline'}</span>
          </div>
          <button className="btn btn-secondary" onClick={fetchScoreboard} style={{ padding: '0.5rem 1rem' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <span className="scoreboard-last-updated">
            Updated {lastRefresh.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="scoreboard-wrapper glass-panel">
        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
          <table className="scoreboard-table">
            <thead>
              <tr>
                <th className="scoreboard-th scoreboard-th--rank">#</th>
                <th className="scoreboard-th scoreboard-th--user">Contestant</th>
                {problems.map((p) => (
                  <th key={p.problemId} className="scoreboard-th scoreboard-th--problem">
                    {p.shortName}
                  </th>
                ))}
                <th className="scoreboard-th scoreboard-th--score">
                  {scoreboard.mode === 'ICPC' ? 'Solved' : 'Score'}
                </th>
                {scoreboard.mode === 'ICPC' && (
                  <th className="scoreboard-th scoreboard-th--penalty">Penalty</th>
                )}
              </tr>
            </thead>
            <tbody>
              {scoreboard.entries.length === 0 && (
                <tr>
                  <td colSpan={problems.length + 4} className="scoreboard-empty">
                    No submissions yet
                  </td>
                </tr>
              )}
              {scoreboard.entries.map((entry) => {
                const rowClass = getRankColor(entry.rank);
                return (
                  <tr key={entry.userId} className={`scoreboard-row ${rowClass}`}>
                    <td className="scoreboard-td scoreboard-td--rank">
                      <div className="scoreboard-rank">
                        {getRankIcon(entry.rank)}
                        <span>{entry.rank}</span>
                      </div>
                    </td>
                    <td className="scoreboard-td scoreboard-td--user">
                      <div className="scoreboard-user">
                        <div className="scoreboard-avatar">
                          {(entry.displayName || entry.username)[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="scoreboard-username">{entry.displayName || entry.username}</div>
                          <div className="scoreboard-handle">@{entry.username}</div>
                        </div>
                      </div>
                    </td>
                    {entry.problems.map((prob) => (
                      <ProblemCell key={prob.problemId} result={prob} mode={scoreboard.mode} />
                    ))}
                    <td className="scoreboard-td scoreboard-td--score">
                      <strong>{entry.totalScore}</strong>
                    </td>
                    {scoreboard.mode === 'ICPC' && (
                      <td className="scoreboard-td scoreboard-td--penalty">
                        {entry.penaltyMinutes > 0 ? `${entry.penaltyMinutes}m` : '-'}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ScoreboardPage;
