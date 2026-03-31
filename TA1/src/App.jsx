import { BrowserRouter, Routes, Route } from 'react-router-dom';
import UserUI from './Frontend/pages/SurveyPage.jsx';
import AdminDashboard from './Frontend/pages/DashboardPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UserUI />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;