import { Route, Routes } from 'react-router-dom';
import { SkillSwapProvider } from './context/SkillSwapContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/MarketplacePage';
import SkillDetailsPage from './pages/SkillDetailsPage';
import CreditWalletPage from './pages/CreditWalletPage';
import MySessionsPage from './pages/MySessionsPage';
import MentorDeskPage from './pages/MentorDeskPage';
import MemberProfilePage from './pages/MemberProfilePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <SkillSwapProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/skills/:id" element={<SkillDetailsPage />} />
          <Route path="/wallet" element={<CreditWalletPage />} />
          <Route path="/sessions" element={<MySessionsPage />} />
          <Route path="/mentor-desk" element={<MentorDeskPage />} />
          <Route path="/profile" element={<MemberProfilePage />} />
          <Route path="/profile/:memberId" element={<MemberProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </SkillSwapProvider>
  );
}
