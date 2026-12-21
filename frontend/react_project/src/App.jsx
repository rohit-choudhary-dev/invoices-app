import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignUp from "./pages/Signup";
import Login from "./pages/Login";
import OwnerDashboard from "./pages/OwnerDashboard";
import MemberJoin from "./pages/MemberJoin";
import EmployeeUpload from "./pages/EmployeeUpload";
import ManagerPage from "./pages/ManagerPage";
import FinancePage from "./pages/FinancePage";
import PhonePeTest from "./pages/PhonePeTest";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/:company_id" element={<OwnerDashboard />} />
        <Route path="/join/:token" element={<MemberJoin />} />
        <Route path="/employee" element={<EmployeeUpload />} />
        <Route path="/manager" element={<ManagerPage />} />
        <Route path="/finance" element={<FinancePage />} />
        <Route path="/phonepe-test" element={<PhonePeTest />} />

      </Routes>
    </BrowserRouter>
  );
}
export default App;