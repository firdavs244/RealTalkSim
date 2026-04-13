import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { WeeklyReport, ReportSummary } from '@/types/report';

export async function getLatestReport(): Promise<WeeklyReport> {
  const response = await apiClient.get<WeeklyReport>(API_ENDPOINTS.REPORTS.LATEST);
  return response.data;
}

export async function getReportHistory(): Promise<ReportSummary[]> {
  const response = await apiClient.get<ReportSummary[]>(API_ENDPOINTS.REPORTS.HISTORY);
  return response.data;
}

export async function markReportRead(reportId: string): Promise<void> {
  await apiClient.post(API_ENDPOINTS.REPORTS.MARK_READ(reportId));
}
