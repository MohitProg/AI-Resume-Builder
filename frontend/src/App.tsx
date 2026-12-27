import "./App.css";
import Layout from "./Layout";

import RouteProtector from "./Middleware/RouteProtector";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import { Login } from "./pages/Login";
import ResumeHistory from "./pages/ResumeHistory";
import TemplatesPage from "./pages/TemplatesPage";
import AtsAnalyzer from "./pages/AtsAnalyzer";
import NotFound from "./pages/NotFound";

import { Signup } from "./pages/Signup";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<RouteProtector />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<ResumeHistory />} />
              <Route path="/new-resume" element={<Home />} />
              <Route path="/resumes/:id" element={<Home />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/ats-analyzer" element={<AtsAnalyzer />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
