import apiClient from './apiClient';

export interface ContestListDto {
  id: string;
  title: string;
  contestMode: string;
  status: string;
  startTime: string;
  endTime: string;
  isPublic: boolean;
  problemCount: number;
  submissionCount: number;
}

export interface ContestDto extends ContestListDto {
  description?: string;
  freezeTime?: string;
  createdById: string;
  creatorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContestRequest {
  title: string;
  description?: string;
  contestMode: string;
  status: string;
  startTime: string;
  endTime: string;
  freezeTime?: string;
  isPublic: boolean;
}

export interface UpdateContestRequest {
  title?: string;
  description?: string;
  contestMode?: string;
  status?: string;
  startTime?: string;
  endTime?: string;
  freezeTime?: string;
  isPublic?: boolean;
}

export interface AnnouncementDto {
  id: string;
  contestId: string;
  title: string;
  content: string;
  createdById: string;
  creatorName: string;
  createdAt: string;
}

export interface CreateAnnouncementRequest {
  title: string;
  content: string;
}

export interface ClarificationDto {
  id: string;
  contestId: string;
  problemId?: string;
  problemShortName?: string;
  userId: string;
  username: string;
  question: string;
  answer?: string;
  answeredById?: string;
  answeredByName?: string;
  isPublic: boolean;
  createdAt: string;
  answeredAt?: string;
}

export interface CreateClarificationRequest {
  problemId?: string;
  question: string;
}

export interface AnswerClarificationRequest {
  answer: string;
  isPublic: boolean;
}

export const contestService = {
  getContests: async (): Promise<ContestListDto[]> => {
    const response = await apiClient.get<ContestListDto[]>('/contests');
    return response.data;
  },

  getContest: async (id: string): Promise<ContestDto> => {
    const response = await apiClient.get<ContestDto>(`/contests/${id}`);
    return response.data;
  },

  createContest: async (request: CreateContestRequest): Promise<ContestDto> => {
    const response = await apiClient.post<ContestDto>('/contests', request);
    return response.data;
  },

  updateContest: async (id: string, request: UpdateContestRequest): Promise<ContestDto> => {
    const response = await apiClient.put<ContestDto>(`/contests/${id}`, request);
    return response.data;
  },

  deleteContest: async (id: string): Promise<void> => {
    await apiClient.delete(`/contests/${id}`);
  },

  // Announcements
  getAnnouncements: async (contestId: string): Promise<AnnouncementDto[]> => {
    const response = await apiClient.get<AnnouncementDto[]>(`/contests/${contestId}/announcements`);
    return response.data;
  },

  createAnnouncement: async (contestId: string, request: CreateAnnouncementRequest): Promise<AnnouncementDto> => {
    const response = await apiClient.post<AnnouncementDto>(`/contests/${contestId}/announcements`, request);
    return response.data;
  },

  deleteAnnouncement: async (id: string): Promise<void> => {
    await apiClient.delete(`/announcements/${id}`);
  },

  // Clarifications
  getClarifications: async (contestId: string): Promise<ClarificationDto[]> => {
    const response = await apiClient.get<ClarificationDto[]>(`/contests/${contestId}/clarifications`);
    return response.data;
  },

  askClarification: async (contestId: string, request: CreateClarificationRequest): Promise<ClarificationDto> => {
    const response = await apiClient.post<ClarificationDto>(`/contests/${contestId}/clarifications`, request);
    return response.data;
  },

  answerClarification: async (id: string, request: AnswerClarificationRequest): Promise<ClarificationDto> => {
    const response = await apiClient.put<ClarificationDto>(`/clarifications/${id}/answer`, request);
    return response.data;
  }
};

export default contestService;
