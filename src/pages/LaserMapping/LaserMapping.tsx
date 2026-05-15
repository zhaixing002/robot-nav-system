import React, { useState } from "react";
import {
  Button,
  Modal,
  Input,
  Select,
  Form,
  Typography,
  Space,
  message,
} from "antd";
import {
  ClearOutlined,
  AimOutlined,
  PlayCircleOutlined,
  SettingOutlined,
  StopOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../store/useStore";
import Radar3D from "./Radar3D";
import DirectionPad from "./DirectionPad";
import "./LaserMapping.css";

const { Title, Text } = Typography;

const LaserMapping: React.FC = () => {
  const navigate = useNavigate();
  const { isMapping, setIsMapping, addMap, setCurrentMap } = useStore();
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [savedMapName, setSavedMapName] = useState("");
  const [form] = Form.useForm();
  const tfX = useStore((s) => s.tfX);
  const tfY = useStore((s) => s.tfY);
  const tfZ = useStore((s) => s.tfZ);
  const tfYaw = useStore((s) => s.tfYaw);

  const handleStartMapping = () => {
    setIsMapping(true);
    message.info("开始建图...");
  };

  const handleStopMapping = () => {
    setIsMapping(false);
    form.resetFields();
    setSaveModalOpen(true);
  };

  const handleSaveMap = () => {
    form.validateFields().then((values) => {
      const mapId = `map_${Date.now()}`;
      const newMap = {
        id: mapId,
        name: values.mapName,
        deviceType: values.deviceType,
        createdAt: new Date().toISOString(),
      };
      addMap(newMap);
      setSavedMapName(values.mapName);
      setSaveModalOpen(false);
      setSuccessModalOpen(true);
    });
  };

  const handleGoEditor = () => {
    // Find the map we just saved
    const store = useStore.getState();
    const saved = store.mapList[store.mapList.length - 1];
    if (saved) {
      setCurrentMap(saved);
    }
    setSuccessModalOpen(false);
    navigate("/editor");
  };

  const handleCancel = () => {
    setSuccessModalOpen(false);
  };

  return (
    <div className="mapping-page">
      {/* Header toolbar */}
      <div className="mapping-toolbar">
        <div className="mapping-toolbar-left">
          <Button
            className="back-btn"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/")}
          />
          <Title level={4} style={{ margin: 0 }}>
            创建地图
          </Title>
        </div>
        <Space>
          <Button icon={<ClearOutlined />} disabled={!isMapping}>
            清除路径
          </Button>
          <Button icon={<AimOutlined />} disabled={!isMapping}>
            初始定位
          </Button>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={handleStartMapping}
            disabled={isMapping}
          >
            启动建图
          </Button>
          <Button icon={<SettingOutlined />}>其他</Button>
        </Space>
      </div>

      {/* Main area: 3D Radar */}
      <div className="mapping-radar-area">
        <div className="radar-container">
          <Radar3D isMapping={isMapping} />

          {/* TF Coordinate overlay - top left */}
          <div className="tf-overlay">
            <div className="tf-title">TF 坐标</div>
            <div className="tf-row">
              <span className="tf-label">X轴</span>
              <span className="tf-value">{tfX.toFixed(2)}</span>
            </div>
            <div className="tf-row">
              <span className="tf-label">Y轴</span>
              <span className="tf-value">{tfY.toFixed(2)}</span>
            </div>
            <div className="tf-row">
              <span className="tf-label">Z轴</span>
              <span className="tf-value">{tfZ.toFixed(2)}</span>
            </div>
            <div className="tf-row">
              <span className="tf-label">Yaw</span>
              <span className="tf-value">{tfYaw.toFixed(1)}°</span>
            </div>
          </div>

          {/* Direction pad overlay - bottom left */}
          <div className="dpad-overlay">
            <DirectionPad />
          </div>

          {/* Mapping status indicator */}
          {isMapping && (
            <div className="mapping-status">
              <span className="status-dot" />
              建图中...
            </div>
          )}
        </div>
      </div>

      {/* Bottom action */}
      <div className="mapping-footer">
        <Button
          danger
          size="large"
          icon={<StopOutlined />}
          onClick={handleStopMapping}
          disabled={!isMapping}
          className="stop-btn"
        >
          停止建图
        </Button>
      </div>

      {/* Save Map Dialog */}
      <Modal
        title="保存地图"
        open={saveModalOpen}
        onOk={handleSaveMap}
        onCancel={() => setSaveModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            label="设备类型"
            name="deviceType"
            rules={[{ required: true, message: "请输入设备类型" }]}
          >
            <Select placeholder="请选择设备类型">
              <Select.Option value="R2000">R2000 激光雷达</Select.Option>
              <Select.Option value="R3000">R3000 激光雷达</Select.Option>
              <Select.Option value="LIDAR-X1">LIDAR-X1</Select.Option>
              <Select.Option value="LIDAR-X2">LIDAR-X2</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="地图名称"
            name="mapName"
            rules={[{ required: true, message: "请输入地图名称" }]}
          >
            <Input placeholder="请输入地图名称" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Success Modal */}
      <Modal
        open={successModalOpen}
        footer={null}
        width={480}
        onCancel={handleCancel}
        centered
      >
        <div style={{ textAlign: "center", padding: "16px 0" }}>
          <div style={{ fontSize: 48, marginBottom: 16, color: "#52c41a" }}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle
                cx="24"
                cy="24"
                r="22"
                stroke="#52c41a"
                strokeWidth="3"
                fill="#f6ffed"
              />
              <path
                d="M14 24L21 31L34 18"
                stroke="#52c41a"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <Title level={4} style={{ margin: "0 0 8px" }}>
            地图保存成功
          </Title>
          <Text className="success-desc">
            地图「{savedMapName}
            」已成功保存到服务器，您可以点击下方编辑按钮去编辑地图
          </Text>
          <Button
            type="primary"
            size="large"
            onClick={handleGoEditor}
            style={{ background: "#1677ff", minWidth: 180 }}
          >
            编辑地图
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default LaserMapping;
