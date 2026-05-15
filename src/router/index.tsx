import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import Login from '../pages/Login/Login';
import Home from '../pages/Home/Home';
import LaserMapping from '../pages/LaserMapping/LaserMapping';
import MapEditor from '../pages/MapEditor/MapEditor';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isLoggedIn = useStore((s) => s.isLoggedIn);
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AppRouter: React.FC = () => {
  const isLoggedIn = useStore((s) => s.isLoggedIn);

  return (
    <Routes>
      <Route path="/login" element={isLoggedIn ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />
      <Route
        path="/mapping"
        element={
          <PrivateRoute>
            <LaserMapping />
          </PrivateRoute>
        }
      />
      <Route
        path="/editor"
        element={
          <PrivateRoute>
            <MapEditor />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to={isLoggedIn ? '/' : '/login'} replace />} />
    </Routes>
  );
};

export default AppRouter;
