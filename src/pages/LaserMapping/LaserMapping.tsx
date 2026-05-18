import React, { useState } from "react";
import {
  Button,
  Drawer,
  Input,
  InputNumber,
  Select,
  Form,
  Typography,
  Space,
  message,
  Dropdown,
} from "antd";
import {
  ClearOutlined,
  AimOutlined,
  PlayCircleOutlined,
  SettingOutlined,
  StopOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../store/useStore";
import type { MapInfo } from "../../types";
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

  const [customDeviceType, setCustomDeviceType] = useState<string | undefined>(undefined);

  const handleStopMapping = () => {
    setIsMapping(false);
    form.resetFields();
    setCustomDeviceType(undefined);
    setSaveModalOpen(true);
  };

  const handleSaveMap = () => {
    form.validateFields().then((values) => {
      const mapId = `map_${Date.now()}`;
      const deviceType = values.deviceType;
      const isCustom = deviceType === '自定义';
      const newMap: MapInfo = {
        id: mapId,
        name: values.mapName,
        deviceType,
        createdAt: new Date().toISOString(),
      };
      if (isCustom) {
        newMap.upperSectionValue = values.upperSectionValue;
        newMap.lowerSectionValue = values.lowerSectionValue;
      }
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
      {/* Toolbar — floating on top of radar */}
      <div className="mapping-toolbar">
        <div className="mapping-toolbar-left">
          <Title level={4} style={{ margin: 0, fontSize: 16 }}>
            创建地图
          </Title>
        </div>
        <Space size="small">
          <Button icon={<ClearOutlined />} disabled={!isMapping} onClick={() => message.success('路径已清除')}>
            清除路径
          </Button>
          <Button icon={<AimOutlined />} disabled={!isMapping} onClick={() => message.success('初始定位成功')}>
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
          <Dropdown
            menu={{
              items: [
                { key: 'initial', label: '初始定位', onClick: () => message.success('初始定位成功') },
                { key: 'quick', label: '快速定位', onClick: () => message.success('快速定位成功') },
              ],
            }}
          >
            <Button icon={<SettingOutlined />}>
              其他 <DownOutlined />
            </Button>
          </Dropdown>
        </Space>
      </div>

      {/* Full-size 3D Radar area */}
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

          {/* Stop button — floating at bottom center */}
          <div className="stop-overlay">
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
        </div>
      </div>

      {/* Save Map Drawer — slides in from right */}
      <Drawer
        title="保存地图"
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        width={400}
        footer={
          <Space style={{ float: 'right' }}>
            <Button onClick={() => setSaveModalOpen(false)}>取消</Button>
            <Button type="primary" onClick={handleSaveMap}>保存</Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="设备类型"
            name="deviceType"
            rules={[{ required: true, message: "请选择设备类型" }]}
          >
            <Select
              placeholder="请选择设备类型"
              onChange={(v) => setCustomDeviceType(v)}
            >
              <Select.Option value="AGV">AGV</Select.Option>
              <Select.Option value="G1机器人">G1机器人</Select.Option>
              <Select.Option value="Go2机器狗">Go2机器狗</Select.Option>
              <Select.Option value="自定义">自定义</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="地图名称"
            name="mapName"
            rules={[{ required: true, message: "请输入地图名称" }]}
          >
            <Input placeholder="请输入地图名称" />
          </Form.Item>
          {customDeviceType === '自定义' && (
            <>
              <Form.Item
                label="上截面值"
                name="upperSectionValue"
                rules={[{ required: true, message: "请输入上截面值" }]}
              >
                <InputNumber
                  min={0.01}
                  step={0.01}
                  style={{ width: '100%' }}
                  placeholder="上截面值"
                />
              </Form.Item>
              <Form.Item
                label="下截面值"
                name="lowerSectionValue"
                rules={[{ required: true, message: "请输入下截面值" }]}
              >
                <InputNumber
                  min={0.01}
                  step={0.01}
                  style={{ width: '100%' }}
                  placeholder="下截面值"
                />
              </Form.Item>
            </>
          )}
        </Form>
      </Drawer>

      {/* Success Drawer — slides in from right */}
      <Drawer
        title="保存成功"
        open={successModalOpen}
        onClose={handleCancel}
        width={360}
      >
        <div style={{ textAlign: "center", padding: "24px 0" }}>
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
          <Title level={5} style={{ margin: "0 0 8px" }}>
            地图保存成功
          </Title>
          <Text className="success-desc">
            地图「{savedMapName}」已保存
          </Text>
          <div style={{ marginTop: 24 }}>
            <Button type="link" size="large" onClick={handleGoEditor} style={{ padding: 0 }}>
              编辑地图 →
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default LaserMapping;
