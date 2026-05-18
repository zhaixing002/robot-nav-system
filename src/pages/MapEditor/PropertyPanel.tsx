import React from "react";
import {
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Button,
  Typography,
} from "antd";
import { AimOutlined, MinusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useStore } from "../../store/useStore";

const { Text } = Typography;
const { TextArea } = Input;

const PropertyPanel: React.FC = () => {
  const currentMap = useStore((s) => s.currentMap);
  const selectedElementId = useStore((s) => s.selectedElementId);
  const selectedElementType = useStore((s) => s.selectedElementType);
  const positions = useStore((s) => s.positions);
  const paths = useStore((s) => s.paths);
  const setSelectedElementId = useStore((s) => s.setSelectedElementId);
  const setSelectedElementType = useStore((s) => s.setSelectedElementType);
  const updatePosition = useStore((s) => s.updatePosition);
  const deletePosition = useStore((s) => s.deletePosition);
  const updatePath = useStore((s) => s.updatePath);
  const deletePath = useStore((s) => s.deletePath);

  if (!currentMap) {
    return (
      <div className="property-panel">
        <div className="property-empty">
          <Text type="secondary">请先打开地图</Text>
        </div>
      </div>
    );
  }

  // ── Element list (shown when nothing selected or alongside form) ──
  const renderElementList = () => (
    <div className="prop-elem-list">
      <div className="prop-elem-section">
        <div className="prop-elem-section-title">位置</div>
        {positions.length === 0 && (
          <div className="prop-elem-empty">暂无位置</div>
        )}
        {positions.map((p) => (
          <div
            key={p.id}
            className={`prop-elem-item${
              selectedElementId === p.id ? " active" : ""
            }`}
            onClick={() => {
              setSelectedElementId(p.id);
              setSelectedElementType("position");
            }}
          >
            <AimOutlined className="prop-elem-icon" />
            <span>{p.name}</span>
          </div>
        ))}
      </div>
      <div className="prop-elem-section">
        <div className="prop-elem-section-title">路径</div>
        {paths.length === 0 && <div className="prop-elem-empty">暂无路径</div>}
        {paths.map((p) => (
          <div
            key={p.id}
            className={`prop-elem-item${
              selectedElementId === p.id ? " active" : ""
            }`}
            onClick={() => {
              setSelectedElementId(p.id);
              setSelectedElementType("path");
            }}
          >
            <MinusOutlined className="prop-elem-icon" />
            <span>{p.name}</span>
          </div>
        ))}
      </div>
    </div>
  );

  // ── Position editing ──
  if (selectedElementType === "position") {
    const pos = positions.find((p) => p.id === selectedElementId);
    if (!pos)
      return (
        <div className="property-panel">
          <div className="property-header">属性</div>
          {renderElementList()}
        </div>
      );

    return (
      <div className="property-panel">
        <div className="property-header">属性</div>
        {renderElementList()}
        <div className="prop-form-divider" />
        <Form
          layout="vertical"
          size="small"
          className="property-form prop-form-position"
        >
          <Form.Item label="名称">
            <Input
              value={pos.name}
              onChange={(e) => updatePosition(pos.id, { name: e.target.value })}
            />
          </Form.Item>
          <Form.Item label="X坐标">
            <InputNumber
              value={pos.x}
              onChange={(v) => updatePosition(pos.id, { x: v ?? 0 })}
              style={{ width: "100%" }}
              step={0.01}
            />
          </Form.Item>
          <Form.Item label="Y坐标">
            <InputNumber
              value={pos.y}
              onChange={(v) => updatePosition(pos.id, { y: v ?? 0 })}
              style={{ width: "100%" }}
              step={0.01}
            />
          </Form.Item>
          <Form.Item label="Z坐标">
            <InputNumber
              value={pos.z}
              onChange={(v) => updatePosition(pos.id, { z: v ?? 0 })}
              style={{ width: "100%" }}
              step={0.01}
            />
          </Form.Item>
          <Form.Item label="Yaw(°)">
            <InputNumber
              value={pos.yaw}
              onChange={(v) => updatePosition(pos.id, { yaw: v ?? 0 })}
              style={{ width: "100%" }}
              step={0.1}
            />
          </Form.Item>
          <Form.Item label="动作">
            <Select
              value={pos.action}
              onChange={(v) => updatePosition(pos.id, { action: v })}
            >
              <Select.Option value="开心">开心</Select.Option>
              <Select.Option value="伸展">伸展</Select.Option>
              <Select.Option value="打招呼">打招呼</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="类型">
            <Select
              value={pos.type}
              onChange={(v) => updatePosition(pos.id, { type: v })}
            >
              <Select.Option value="停靠点">停靠点</Select.Option>
              <Select.Option value="充电点">充电点</Select.Option>
              <Select.Option value="等待点">等待点</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="自动播放">
            <Switch
              checked={pos.autoPlay}
              onChange={(v) => updatePosition(pos.id, { autoPlay: v })}
            />
          </Form.Item>
          <Form.Item label="避障">
            <Switch
              checked={pos.obstacleAvoidance}
              onChange={(v) => updatePosition(pos.id, { obstacleAvoidance: v })}
            />
          </Form.Item>
          <Form.Item label="内容详情">
            <TextArea
              value={pos.contentZh}
              onChange={(e) =>
                updatePosition(pos.id, { contentZh: e.target.value })
              }
              placeholder="请输入中文讲解内容"
              rows={3}
              style={{ marginBottom: 8 }}
            />
            <TextArea
              value={pos.contentEn}
              onChange={(e) =>
                updatePosition(pos.id, { contentEn: e.target.value })
              }
              placeholder="请输入English讲解内容"
              rows={3}
            />
          </Form.Item>
          <Button
            danger
            icon={<DeleteOutlined />}
            block
            onClick={() => deletePosition(pos.id)}
          >
            删除位置
          </Button>
        </Form>
      </div>
    );
  }

  // ── Path editing ──
  if (selectedElementType === "path") {
    const path = paths.find((p) => p.id === selectedElementId);
    if (!path) {
      return (
        <div className="property-panel">
          <div className="property-header">属性</div>
          {renderElementList()}
          <div className="property-empty">
            <Text type="secondary">请选择元素以编辑属性</Text>
          </div>
        </div>
      );
    }

    return (
      <div className="property-panel">
        <div className="property-header">属性</div>
        {renderElementList()}
        <div className="prop-form-divider" />
        <Form layout="vertical" size="small" className="property-form">
          <Form.Item label="名称">
            <Input
              value={path.name}
              onChange={(e) => updatePath(path.id, { name: e.target.value })}
            />
          </Form.Item>
          <Form.Item label="类型">
            <Input value={path.type === "line" ? "直线" : "曲线"} disabled />
          </Form.Item>
          <Form.Item label="位置A">
            <Select
              value={path.positionA}
              onChange={(v) => updatePath(path.id, { positionA: v })}
            >
              {positions.map((p) => (
                <Select.Option key={p.id} value={p.id}>
                  {p.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="位置B">
            <Select
              value={path.positionB}
              onChange={(v) => updatePath(path.id, { positionB: v })}
            >
              {positions.map((p) => (
                <Select.Option key={p.id} value={p.id}>
                  {p.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="方向">
            <Select
              value={path.direction}
              onChange={(v) => updatePath(path.id, { direction: v })}
            >
              <Select.Option value="正向">正向</Select.Option>
              <Select.Option value="反向">反向</Select.Option>
              <Select.Option value="双向">双向</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="线速度（m/s）">
            <InputNumber
              value={path.linearSpeed}
              onChange={(v) => updatePath(path.id, { linearSpeed: v ?? 0 })}
              style={{ width: "100%" }}
              step={0.1}
            />
          </Form.Item>
          <Form.Item label="角速度（rad/s）">
            <InputNumber
              value={path.angularSpeed}
              onChange={(v) => updatePath(path.id, { angularSpeed: v ?? 0 })}
              style={{ width: "100%" }}
              step={0.1}
            />
          </Form.Item>
          <Form.Item label="路径描述">
            <TextArea
              value={path.description}
              onChange={(e) =>
                updatePath(path.id, { description: e.target.value })
              }
              rows={4}
              placeholder="请输入路径描述"
            />
          </Form.Item>
          <Button
            danger
            icon={<DeleteOutlined />}
            block
            onClick={() => deletePath(path.id)}
          >
            删除路径
          </Button>
        </Form>
      </div>
    );
  }

  // ── Default: show element list ──
  return (
    <div className="property-panel">
      <div className="property-header">属性</div>
      {renderElementList()}
      {positions.length === 0 && paths.length === 0 && (
        <div className="property-empty">
          <Text type="secondary">暂无元素，请先在地图上添加</Text>
        </div>
      )}
    </div>
  );
};

export default PropertyPanel;
