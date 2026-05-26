import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Workouts from "./pages/Workouts";
import Diet from "./pages/Diet";
import Progress from "./pages/Progress";
import Profile from "./pages/Profile";
import Subscription from "./pages/Subscription";

const App = (): JSX.Element => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={<PrivateRoute><Dashboard /></PrivateRoute>}
      />
      <Route
        path="/workouts"
        element={<PrivateRoute><Workouts /></PrivateRoute>}
      />
      <Route
        path="/diet"
        element={<PrivateRoute><Diet /></PrivateRoute>}
      />
      <Route
        path="/progress"
        element={<PrivateRoute><Progress /></PrivateRoute>}
      />
      <Route
        path="/profile"
        element={<PrivateRoute><Profile /></PrivateRoute>}
      />
      <Route
        path="/subscription"
        element={<PrivateRoute><Subscription /></PrivateRoute>}
      />
    </Routes>
  );
};

export default App;
