import apiClient from './apiClient';

export interface SubmissionListDto {
  id: string;
  contestId: string;
  problemId: string;
  problemTitle: string;
  problemShortName: string;
  userId: string;
  username: string;
  language: string;
  verdict: string;
  score: number;
  executionTimeMs?: number;
  memoryUsedKb?: number;
  submittedAt: string;
}

export interface SubmissionDto extends SubmissionListDto {
  sourceCode: string;
  compilerOutput?: string;
  judgedAt?: string;
}

export interface CreateSubmissionRequest {
  problemId: string;
  language: string;
  sourceCode: string;
}

export interface UpdateVerdictRequest {
  verdict: string;
  score: number;
  executionTimeMs: number;
  memoryUsedKb: number;
  compilerOutput?: string;
}

export const submissionService = {
  getSubmissions: async (contestId: string): Promise<SubmissionListDto[]> => {
    const response = await apiClient.get<SubmissionListDto[]>(`/contests/${contestId}/submissions`);
    return response.data;
  },

  getSubmission: async (id: string): Promise<SubmissionDto> => {
    const response = await apiClient.get<SubmissionDto>(`/submissions/${id}`);
    return response.data;
  },

  submit: async (contestId: string, request: CreateSubmissionRequest): Promise<SubmissionDto> => {
    const response = await apiClient.post<SubmissionDto>(`/contests/${contestId}/submissions`, request);
    return response.data;
  },

  updateVerdict: async (id: string, request: UpdateVerdictRequest): Promise<SubmissionDto> => {
    const response = await apiClient.put<SubmissionDto>(`/submissions/${id}/verdict`, request);
    return response.data;
  }
};

export default submissionService;
