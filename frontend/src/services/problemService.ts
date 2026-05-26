import apiClient from './apiClient';

export interface ProblemDto {
  id: string;
  contestId: string;
  title: string;
  shortName: string;
  statementHtml?: string;
  statementPdfPath?: string;
  timeLimitMs: number;
  memoryLimitKb: number;
  maxScore: number;
  sortOrder: number;
  testcaseCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProblemRequest {
  title: string;
  shortName: string;
  statementHtml?: string;
  timeLimitMs: number;
  memoryLimitKb: number;
  maxScore: number;
  sortOrder: number;
}

export interface UpdateProblemRequest {
  title?: string;
  shortName?: string;
  statementHtml?: string;
  timeLimitMs?: number;
  memoryLimitKb?: number;
  maxScore?: number;
  sortOrder?: number;
}

export interface TestcaseDto {
  id: string;
  problemId: string;
  inputPath: string;
  outputPath: string;
  isSample: boolean;
  sortOrder: number;
  points: number;
  createdAt: string;
}

export const problemService = {
  getProblems: async (contestId: string): Promise<ProblemDto[]> => {
    const response = await apiClient.get<ProblemDto[]>(`/contests/${contestId}/problems`);
    return response.data;
  },

  getProblem: async (contestId: string, id: string): Promise<ProblemDto> => {
    const response = await apiClient.get<ProblemDto>(`/contests/${contestId}/problems/${id}`);
    return response.data;
  },

  createProblem: async (contestId: string, request: CreateProblemRequest): Promise<ProblemDto> => {
    const response = await apiClient.post<ProblemDto>(`/contests/${contestId}/problems`, request);
    return response.data;
  },

  updateProblem: async (contestId: string, id: string, request: UpdateProblemRequest): Promise<ProblemDto> => {
    const response = await apiClient.put<ProblemDto>(`/contests/${contestId}/problems/${id}`, request);
    return response.data;
  },

  deleteProblem: async (contestId: string, id: string): Promise<void> => {
    await apiClient.delete(`/contests/${contestId}/problems/${id}`);
  },

  uploadPdf: async (contestId: string, id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await apiClient.post(`/contests/${contestId}/problems/${id}/pdf`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Testcase management
  getTestcases: async (problemId: string): Promise<TestcaseDto[]> => {
    const response = await apiClient.get<TestcaseDto[]>(`/problems/${problemId}/testcases`);
    return response.data;
  },

  addTestcase: async (
    problemId: string,
    input: File,
    output: File,
    isSample: boolean,
    sortOrder: number,
    points: number
  ): Promise<TestcaseDto> => {
    const formData = new FormData();
    formData.append('input', input);
    formData.append('output', output);
    formData.append('isSample', String(isSample));
    formData.append('sortOrder', String(sortOrder));
    formData.append('points', String(points));

    const response = await apiClient.post<TestcaseDto>(`/problems/${problemId}/testcases`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteTestcase: async (problemId: string, id: string): Promise<void> => {
    await apiClient.delete(`/problems/${problemId}/testcases/${id}`);
  }
};

export default problemService;
