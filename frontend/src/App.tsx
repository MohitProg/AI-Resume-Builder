import "./App.css";
import Layout from "./layout";
import RouteProtector from "./Middleware/RouteProtector";
import Home from "./pages/Home";
import { Login } from "./pages/Login";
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
               
              <Route path="/" element={<Home />} />
               </Route>
          
         
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
