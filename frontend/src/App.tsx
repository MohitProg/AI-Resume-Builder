import "./App.css";
import Layout from "./Layout";

import RouteProtector from "./Middleware/RouteProtector";
import Home from "./pages/Home";
import { Login } from "./pages/Login";
import ResumeHistory from "./pages/ResumeHistory";
import TemplatesPage from "./pages/TemplatesPage";

import { Signup } from "./pages/Signup";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<RouteProtector />}>
            <Route element={<Layout />}>
              <Route path="/new-resume" element={<Home />} />
              <Route path="/resumes/:id" element={<Home />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/" element={<ResumeHistory />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
