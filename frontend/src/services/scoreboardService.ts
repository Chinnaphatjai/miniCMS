import apiClient from './apiClient';

export type ProblemResultDto = {
  problemId: string;
  shortName: string;
  score: number;
  attempts: number;
  isAccepted: boolean;
  acceptedAt: string | null;
  penaltyMinutes: number;
};

export type ScoreboardEntryDto = {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  totalScore: number;
  penaltyMinutes: number;
  problems: ProblemResultDto[];
};

export type ScoreboardDto = {
  contestId: string;
  mode: 'ICPC' | 'IOI' | 'School';
  isFrozen: boolean;
  lastUpdated: string;
  entries: ScoreboardEntryDto[];
};

export const scoreboardService = {
  getScoreboard: async (contestId: string): Promise<ScoreboardDto> => {
    const { data } = await apiClient.get<ScoreboardDto>(`/contests/${contestId}/scoreboard`);
    return data;
  },

  getScoreboardFrozen: async (contestId: string): Promise<ScoreboardDto> => {
    const { data } = await apiClient.get<ScoreboardDto>(`/contests/${contestId}/scoreboard/frozen`);
    return data;
  },
};
