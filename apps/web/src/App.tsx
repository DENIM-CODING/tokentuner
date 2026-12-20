
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import WorkloadPage from "@/features/workload/WorkloadPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WorkloadPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
