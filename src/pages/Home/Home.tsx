import React from "react";
import { Card, Button, Typography, Row, Col } from "antd";
import { RadarChartOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../store/useStore";
import "./Home.css";

const { Title, Text } = Typography;

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { username, logout } = useStore();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="home-container">
      {/* Header */}
      <header className="home-header">
        <div className="header-left">
          <div className="header-logo">
            <span className="logo-icon-sm">🤖</span>
            <Title level={4} style={{ margin: 0, color: "#fff" }}>
              机器人导航系统
            </Title>
          </div>
          <Text className="header-subtitle">
            激光导航工作台 · 快速进入核心功能
          </Text>
        </div>
        <div className="header-right">
          <span className="header-user">{username}</span>
          <Button
            type="link"
            danger
            onClick={handleLogout}
            style={{ color: "#ff4d4f" }}
          >
            退出登录
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="home-content">
        <Row
          gutter={[32, 32]}
          justify="center"
          style={{ width: "100%", maxWidth: 900 }}
        >
          <Col xs={24} md={12}>
            <Card
              className="module-card"
              hoverable
              onClick={() => navigate("/mapping")}
            >
              <div className="module-card-inner">
                <div
                  className="module-icon-wrap"
                  style={{
                    background: "linear-gradient(135deg, #1677ff, #0958d9)",
                  }}
                >
                  <RadarChartOutlined className="module-icon" />
                </div>
                <div className="module-badge">SLAM</div>
                <Title level={4} className="module-name">
                  激光建图
                </Title>
                <Text className="module-desc">
                  进入实时建图与激光导航扫码界面，快速完成环境扫描与地图生成。
                </Text>
                <Button
                  type="primary"
                  shape="round"
                  className="module-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("/mapping");
                  }}
                >
                  进入功能
                </Button>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              className="module-card"
              hoverable
              onClick={() => navigate("/editor")}
            >
              <div className="module-card-inner">
                <div
                  className="module-icon-wrap"
                  style={{
                    background: "linear-gradient(135deg, #52c41a, #389e0d)",
                  }}
                >
                  <EditOutlined className="module-icon" />
                </div>
                <div className="module-badge" style={{ background: "#52c41a" }}>
                  EDITOR
                </div>
                <Title level={4} className="module-name">
                  地图编辑
                </Title>
                <Text className="module-desc">
                  编辑地图元素与关键区域，优化路径策略，提升导航可用性和稳定性。
                </Text>
                <Button
                  type="primary"
                  shape="round"
                  className="module-btn"
                  style={{ background: "#52c41a", borderColor: "#52c41a" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("/editor");
                  }}
                >
                  进入功能
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Home;
