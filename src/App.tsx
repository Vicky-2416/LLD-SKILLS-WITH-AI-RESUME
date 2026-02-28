import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { StepPage } from "./pages/StepPage";
import { ProofPage } from "./pages/ProofPage";
import { STEPS } from "./data/steps";

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to the first step */}
        <Route path="/" element={<Navigate to="/rb/01-problem" replace />} />

        {/* Exact routes for the 8 build-track steps */}
        {STEPS.map((step) => (
          <Route
            key={step.id}
            path={step.path}
            element={<StepPage stepId={step.id} />}
          />
        ))}

        <Route path="/rb/proof" element={<ProofPage />} />
        <Route path="*" element={<Navigate to="/rb/01-problem" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
