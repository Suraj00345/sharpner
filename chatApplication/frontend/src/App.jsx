import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "../src/pages/userLogin/Login";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ProtectedRoute, PublicRoute } from "./Protected";
import HomePage from "./Components/HomePage";
import UserDetails from "./Components/UserDetails";
import Status from "./pages/statusSection/Status";
import Setting from "./pages/settingSection/Setting";
import useUserStore from "./store/useUserStore";
import { useEffect } from "react";
import { disconnectSocket, initializeSocket } from "./services/chat.service";
import { useChatStore } from "./store/useChatStore";

function App() {
  const { user } = useUserStore();
  const { setCurrentUser, initiSocketListners, cleanup } = useChatStore();

  const userId = user?._id;

  useEffect(() => {
    if (userId) {
      setCurrentUser(user);
      const socket = initializeSocket();

      if (socket) {
        initiSocketListners();
      }
    } else {
      // Clean up ONLY when logged out (userId is null/undefined)
      cleanup();
      disconnectSocket();
    }
  }, [userId]); // 👈 ONLY depend on primitive userId string

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Router>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/user-login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/user-profile" element={<UserDetails />} />
            <Route path="/status" element={<Status />} />
            <Route path="/setting" element={<Setting />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;