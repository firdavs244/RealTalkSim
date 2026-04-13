import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';

import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { VocabularyPage } from '@/pages/VocabularyPage';
import { MistakesPage } from '@/pages/MistakesPage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { GamePage } from '@/pages/GamePage';
import { PvPBattlePage } from '@/pages/PvPBattlePage';
import { PvPHistoryPage } from '@/pages/PvPHistoryPage';
import { WeeklyReportPage } from '@/pages/WeeklyReportPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const routes: RouteObject[] = [
  // Public routes with AuthLayout
  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.LOGIN,
        element: <LoginPage />,
      },
      {
        path: ROUTES.REGISTER,
        element: <RegisterPage />,
      },
    ],
  },

  // Protected routes with AppLayout
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: ROUTES.DASHBOARD,
            element: <DashboardPage />,
          },
          {
            path: ROUTES.VOCABULARY,
            element: <VocabularyPage />,
          },
          {
            path: ROUTES.MISTAKES,
            element: <MistakesPage />,
          },
          {
            path: ROUTES.LEADERBOARD,
            element: <LeaderboardPage />,
          },
          {
            path: ROUTES.PVP,
            element: <PvPBattlePage />,
          },
          {
            path: ROUTES.PVP_HISTORY,
            element: <PvPHistoryPage />,
          },
          {
            path: ROUTES.WEEKLY_REPORT,
            element: <WeeklyReportPage />,
          },
        ],
      },
      {
        path: ROUTES.GAME,
        element: <GamePage />,
      },
    ],
  },

  // Catch-all
  {
    path: '/404',
    element: <NotFoundPage />,
  },
  {
    path: '*',
    element: <Navigate to="/404" replace />,
  },
];

export const router = createBrowserRouter(routes);
