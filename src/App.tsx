import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import KursanmeldungPage from '@/pages/KursanmeldungPage';
import KursteilnehmerPage from '@/pages/KursteilnehmerPage';
import KursePage from '@/pages/KursePage';
import KursleiterinnenPage from '@/pages/KursleiterinnenPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="kursanmeldung" element={<KursanmeldungPage />} />
          <Route path="kursteilnehmer" element={<KursteilnehmerPage />} />
          <Route path="kurse" element={<KursePage />} />
          <Route path="kursleiterinnen" element={<KursleiterinnenPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}