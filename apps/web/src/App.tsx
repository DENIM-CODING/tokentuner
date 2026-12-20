import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import WorkloadPage from "@/features/workload/WorkloadPage";
import ReportPage from "@/features/reports/ReportPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WorkloadPage />} />
        <Route path="/report/:id" element={<ReportPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
