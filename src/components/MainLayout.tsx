import React, { useState } from 'react';
import { Layout, Menu, Typography, Avatar } from 'antd';
import {
  RadarChartOutlined,
  EditOutlined,
  DashboardOutlined,
  TeamOutlined,
  LogoutOutlined,
  MenuOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import './MainLayout.css';

const { Sider, Content, Header } = Layout;
const { Text } = Typography;

const menuItems = [
  {
    key: 'nav-group',
    label: '机器人导航',
    type: 'group' as const,
    children: [
      { key: '/mapping', label: '激光建图', icon: <RadarChartOutlined /> },
      { key: '/editor', label: '地图编辑', icon: <EditOutlined /> },
    ],
  },
  {
    key: 'mgmt-group',
    label: '机器人管理',
    type: 'group' as const,
    children: [
      { key: '/robot-control', label: '机器设备操控', icon: <DashboardOutlined /> },
      { key: '/user-management', label: '用户管理', icon: <TeamOutlined /> },
    ],
  },
];

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { username, logout } = useStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Layout className="main-layout">
      {/* Header: system name/logo on left, logout on right */}
      <Header className="main-header">
        <div className="header-left">
          <RobotOutlined className="header-logo-icon" />
          <Text className="header-system-name">机器人导航系统</Text>
        </div>
        <div className="header-right">
          <div className="header-logout-btn" onClick={handleLogout}>
            <LogoutOutlined />
            <span>退出登录</span>
          </div>
        </div>
      </Header>

      {/* Body: sidebar + content */}
      <Layout className="main-body">
        <Sider
          className="main-sider"
          width={220}
          collapsedWidth={64}
          collapsible
          collapsed={collapsed}
          trigger={null}
        >
          {/* Navigation menu */}
          <div className="sider-scroll-area">
            <Menu
              mode="inline"
              selectedKeys={[location.pathname]}
              items={menuItems}
              onClick={({ key }) => navigate(key)}
              className="sider-menu"
            />
          </div>

          {/* Collapse trigger on the right edge */}
          <div className="sider-collapse-trigger" onClick={() => setCollapsed(!collapsed)}>
            <MenuOutlined />
          </div>

          {/* User info at bottom */}
          <div className="sider-user-bottom">
            <Avatar
              size={32}
              style={{ backgroundColor: '#1677ff', flexShrink: 0 }}
            >
              {username.charAt(0).toUpperCase()}
            </Avatar>
            {!collapsed && (
              <Text className="sider-username">{username}</Text>
            )}
          </div>
        </Sider>

        <Content className="main-content">
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
