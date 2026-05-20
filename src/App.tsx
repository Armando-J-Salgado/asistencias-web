import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { RequireAuth } from './components/RequireAuth';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Profile } from './pages/Profile';
import { StudentAttendances } from './pages/student/Attendances';
import { StudentAttendanceDetail } from './pages/student/AttendanceDetail';
import { StudentGroups } from './pages/student/Groups';
import { AssistantSections } from './pages/assistant/Sections';
import { AssistantSectionStudents } from './pages/assistant/SectionStudents';
import { AssistantSectionGroups } from './pages/assistant/SectionGroups';
import { AssistantSectionAssistantships } from './pages/assistant/SectionAssistantships';
import { AssistantshipDashboard } from './pages/assistant/Dashboard';
import { AssistantScan } from './pages/assistant/Scan';
import { AdminUsers } from './pages/admin/Users';
import { AdminUserDetail } from './pages/admin/UserDetail';
import { AdminSections } from './pages/admin/Sections';
import { AppNav } from './layout/AppNav';

function AssistantSectionsEntry() {
  const { me, loading } = useAuth();
  if (loading) return <p className="muted">Cargando…</p>;
  if (me?.personas.includes('ADMIN')) {
    return <Navigate to="/admin/sections" replace />;
  }
  return <AssistantSections />;
}

function HomeRoute() {
  const { me, loading } = useAuth();
  if (loading) return <div className="shell muted">Cargando…</div>;
  if (!me) return <Landing />;
  if (me.personas.includes('ADMIN')) return <Navigate to="/admin/sections" replace />;
  if (me.personas.includes('STUDENT')) return <Navigate to="/student/attendance" replace />;
  if (me.personas.includes('ASSISTANT')) return <Navigate to="/assistant/sections" replace />;
  return <Landing />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-white">
      <div className="shell">
        <AppNav />
        <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />

        <Route
          path="/student/attendance"
          element={
            <RequireAuth anyOf={['STUDENT']}>
              <StudentAttendances />
            </RequireAuth>
          }
        />
        <Route
          path="/student/attendance/:checkId"
          element={
            <RequireAuth anyOf={['STUDENT']}>
              <StudentAttendanceDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/student/groups"
          element={
            <RequireAuth anyOf={['STUDENT']}>
              <StudentGroups />
            </RequireAuth>
          }
        />

        <Route
          path="/assistant/sections"
          element={
            <RequireAuth anyOf={['ASSISTANT', 'ADMIN']}>
              <AssistantSectionsEntry />
            </RequireAuth>
          }
        />
        <Route
          path="/assistant/sections/:sectionId/students"
          element={
            <RequireAuth anyOf={['ASSISTANT', 'ADMIN']}>
              <AssistantSectionStudents />
            </RequireAuth>
          }
        />
        <Route
          path="/assistant/sections/:sectionId/groups"
          element={
            <RequireAuth anyOf={['ASSISTANT', 'ADMIN']}>
              <AssistantSectionGroups />
            </RequireAuth>
          }
        />
        <Route
          path="/assistant/sections/:sectionId/assistantships"
          element={
            <RequireAuth anyOf={['ASSISTANT', 'ADMIN']}>
              <AssistantSectionAssistantships />
            </RequireAuth>
          }
        />
        <Route
          path="/assistant/assistantships/:assistantshipId/dashboard"
          element={
            <RequireAuth anyOf={['ASSISTANT', 'ADMIN']}>
              <AssistantshipDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/assistant/scan"
          element={
            <RequireAuth anyOf={['ASSISTANT', 'ADMIN']}>
              <AssistantScan />
            </RequireAuth>
          }
        />

        <Route
          path="/admin/sections"
          element={
            <RequireAuth anyOf={['ADMIN']}>
              <AdminSections />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireAuth anyOf={['ADMIN']}>
              <AdminUsers />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/users/:userId"
          element={
            <RequireAuth anyOf={['ADMIN']}>
              <AdminUserDetail />
            </RequireAuth>
          }
        />

        <Route path="*" element={<p className="muted">No encontrado. <Link to="/">Inicio</Link></p>} />
      </Routes>
      </div>
    </div>
  );
}
