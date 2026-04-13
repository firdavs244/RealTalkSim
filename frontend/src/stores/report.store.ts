import { create } from 'zustand';
import type { WeeklyReport, ReportSummary } from '@/types/report';
import * as reportService from '@/services/report.service';

interface ReportState {
  latestReport: WeeklyReport | null;
  history: ReportSummary[];
  isLoading: boolean;
  error: string | null;
}

interface ReportActions {
  fetchLatestReport: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  markAsRead: (reportId: string) => Promise<void>;
}

type ReportStore = ReportState & ReportActions;

export const useReportStore = create<ReportStore>((set, get) => ({
  latestReport: null,
  history: [],
  isLoading: false,
  error: null,

  fetchLatestReport: async () => {
    set({ isLoading: true, error: null });
    try {
      const latestReport = await reportService.getLatestReport();
      set({ latestReport, isLoading: false });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to load report';
      set({ error: message, isLoading: false });
    }
  },

  fetchHistory: async () => {
    try {
      const history = await reportService.getReportHistory();
      set({ history });
    } catch {
      // History is supplementary
    }
  },

  markAsRead: async (reportId: string) => {
    try {
      await reportService.markReportRead(reportId);
      const report = get().latestReport;
      if (report && report.id === reportId) {
        set({ latestReport: { ...report, is_read: true } });
      }
    } catch {
      // Silent fail
    }
  },
}));
