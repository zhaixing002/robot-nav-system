import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import MainLayout from '../components/MainLayout';
import Login from '../pages/Login/Login';
import LaserMapping from '../pages/LaserMapping/LaserMapping';
import MapEditor from '../pages/MapEditor/MapEditor';
import RobotControl from '../pages/RobotControl/RobotControl';
import UserManagement from '../pages/UserManagement/UserManagement';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isLoggedIn = useStore((s) => s.isLoggedIn);
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const LayoutRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PrivateRoute>
    <MainLayout>{children}</MainLayout>
  </PrivateRoute>
);

const AppRouter: React.FC = () => {
  const isLoggedIn = useStore((s) => s.isLoggedIn);

  return (
    <Routes>
      <Route path="/login" element={isLoggedIn ? <Navigate to="/mapping" replace /> : <Login />} />
      <Route path="/" element={<Navigate to="/mapping" replace />} />
      <Route
        path="/mapping"
        element={
          <LayoutRoute>
            <LaserMapping />
          </LayoutRoute>
        }
      />
      <Route
        path="/editor"
        element={
          <LayoutRoute>
            <MapEditor />
          </LayoutRoute>
        }
      />
      <Route
        path="/robot-control"
        element={
          <LayoutRoute>
            <RobotControl />
          </LayoutRoute>
        }
      />
      <Route
        path="/user-management"
        element={
          <LayoutRoute>
            <UserManagement />
          </LayoutRoute>
        }
      />
      <Route path="*" element={<Navigate to={isLoggedIn ? '/mapping' : '/login'} replace />} />
    </Routes>
  );
};

export default AppRouter;
