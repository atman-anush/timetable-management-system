import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, lazy, Suspense } from 'react';
import { useAuthStore } from './stores/authStore';
import { useSocketStore } from './stores/socketStore';
import api from './services/api';
import { subscribeToPushNotifications } from './services/pushService';
import Login from './pages/Login.tsx';
import DashboardLayout from './layouts/DashboardLayout.tsx';
import LoadingScreen from './components/LoadingScreen.tsx';

// Code-split pages for low bundle size and instant navigation
const DashboardRouter = lazy(() => import('./pages/DashboardRouter.tsx'));
const ClassTimetables = lazy(() => import('./pages/ClassTimetables.tsx'));
const StaffTimetables = lazy(() => import('./pages/StaffTimetables.tsx'));
const MyTimetable = lazy(() => import('./pages/MyTimetable.tsx'));
const PlaceholderPage = lazy(() => import('./components/common/PlaceholderPage.tsx'));
const Messages = lazy(() => import('./pages/Messages.tsx'));
const Substitutions = lazy(() => import('./pages/Substitutions.tsx'));
const Leaves = lazy(() => import('./pages/Leaves.tsx'));
const Attendance = lazy(() => import('./pages/Attendance.tsx'));
const Reports = lazy(() => import('./pages/Reports.tsx'));
const MyClass = lazy(() => import('./pages/MyClass.tsx'));
const MyClassDashboard = lazy(() => import('./pages/MyClassDashboard.tsx'));
const Notifications = lazy(() => import('./pages/Notifications.tsx'));

// Optimized QueryClient configuration for low latency & memory caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 3, // 3 minutes cache freshness
      gcTime: 1000 * 60 * 10,   // 10 minutes cache retention
      refetchOnWindowFocus: false, // Prevents excessive network spam on window focus
      refetchOnReconnect: true,
      retry: 1, // Quick response on failure instead of 3 exponential backoffs
    },
  },
});

const RouteLoader = () => (
  <div className="flex h-48 items-center justify-center">
    <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
  </div>
);

function App() {
  const { user, token, login, logout } = useAuthStore();
  const { connect } = useSocketStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.get('/auth/me').then(res => {
        login(res.data.user, token);
        connect(token);
        subscribeToPushNotifications();
      }).catch(() => {
        logout();
      }).finally(() => {
        setIsLoading(false); // Instant display, no artificial 4s delay
      });
    } else {
      setIsLoading(false);
    }
  }, [token, login, connect, logout]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
            <Route path="/" element={user ? <DashboardLayout /> : <Navigate to="/login" replace />}>
              <Route index element={<DashboardRouter />} />
              <Route path="class-timetables" element={<ClassTimetables />} />
              <Route path="timetable" element={<PlaceholderPage title="Department Timetables" />} />
              <Route path="my-timetable" element={<MyTimetable />} />
              <Route path="my-class" element={<MyClassDashboard />} />
              <Route path="class-students" element={<MyClass />} />
              <Route path="staff-timetables" element={<StaffTimetables />} />
              <Route path="substitutions" element={<Substitutions />} />
              <Route path="leaves" element={<Leaves />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="messages" element={<Messages />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="reports" element={<Reports />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
