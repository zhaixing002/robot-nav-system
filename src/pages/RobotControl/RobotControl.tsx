import React, { useState, useRef } from "react";
import { Button, Typography, Input, message, Tag, Empty } from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  UndoOutlined,
  SearchOutlined,
  AimOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useStore } from "../../store/useStore";
import type { RobotNavStatus } from "../../types";
import "./RobotControl.css";

const { Text, Title } = Typography;

const statusConfig: Record<RobotNavStatus, { color: string; label: string }> = {
  空闲: { color: "#52c41a", label: "空闲" },
  导航中: { color: "#1677ff", label: "导航中" },
  急停: { color: "#ff4d4f", label: "急停" },
  定位中: { color: "#fa8c16", label: "定位中" },
  错误: { color: "#ff4d4f", label: "错误" },
};

const RobotControl: React.FC = () => {
  const { robotStatus, updateTime, setRobotStatus, navPositions } = useStore();
  const [searchText, setSearchText] = useState("");
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const relocating = useRef(false);

  const filteredPositions = navPositions.filter((p) =>
    p.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const selectedPos = navPositions.find((p) => p.id === selectedPosition);
  const statusInfo = statusConfig[robotStatus];

  const handleStartNav = () => {
    setSelectedPosition(null);
    setSearchText("");
  };

  const handleConfirmNav = () => {
    if (!selectedPosition) {
      message.warning("请选择目标位置");
      return;
    }
    setRobotStatus("导航中");
    const pos = navPositions.find((p) => p.id === selectedPosition);
    message.success(`开始导航至：${pos?.name || selectedPosition}`);
  };

  const handleEmergencyStop = () => {
    setRobotStatus("急停");
    message.warning("急停已触发");
  };

  const handleRelocate = () => {
    if (relocating.current) return;
    relocating.current = true;
    setRobotStatus("定位中");
    message.info("正在重定位...");
    setTimeout(() => {
      setRobotStatus("空闲");
      relocating.current = false;
      message.success("重定位完成");
    }, 3000);
  };

  const handleReset = () => {
    setRobotStatus("空闲");
    message.success("状态已重置");
  };

  return (
    <div className="rc-page">
      <header className="rc-header">
        <div className="rc-header-left">
          <Title level={4} style={{ margin: 0, fontSize: 16 }}>
            机器人操控
          </Title>
        </div>
        <div className="rc-header-right">
          <span
            className="rc-status-badge"
            style={{ backgroundColor: statusInfo.color }}
          >
            <span className="rc-status-dot" />
            {statusInfo.label}
          </span>
        </div>
      </header>

      <div className="rc-body">
        {/* Left column: status + commands */}
        <div className="rc-left">
          {/* ── Status panel ── */}
          <div className="rc-panel rc-status-panel">
            <div className="rc-panel-title">系统状态</div>
            <div className="rc-status-display">
              <div
                className="rc-status-indicator"
                style={{ borderColor: statusInfo.color }}
              >
                <span
                  className="rc-status-pulse"
                  style={{ backgroundColor: statusInfo.color }}
                />
                <span
                  className="rc-status-text"
                  style={{ color: statusInfo.color }}
                >
                  {statusInfo.label}
                </span>
              </div>
              <div className="rc-status-meta">
                <div className="rc-meta-item">
                  <span className="rc-meta-label">更新时间</span>
                  <span className="rc-meta-value">{updateTime || "--"}</span>
                </div>
                <div className="rc-meta-item">
                  <span className="rc-meta-label">当前状态</span>
                  <Tag color={statusInfo.color}>{statusInfo.label}</Tag>
                </div>
              </div>
            </div>
          </div>

          {/* ── Commands panel ── */}
          <div className="rc-panel rc-commands-panel">
            <div className="rc-panel-title">操控指令</div>
            <div className="rc-commands-grid">
              <Button
                block
                size="large"
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={handleStartNav}
                disabled={robotStatus !== "空闲"}
                className="rc-cmd-btn"
              >
                开始导航
              </Button>
              <Button
                block
                size="large"
                danger
                icon={<PauseCircleOutlined />}
                onClick={handleEmergencyStop}
                disabled={robotStatus !== "导航中" && robotStatus !== "定位中"}
                className="rc-cmd-btn"
              >
                急停
              </Button>
              <Button
                block
                size="large"
                icon={<ReloadOutlined />}
                onClick={handleRelocate}
                disabled={robotStatus !== "空闲"}
                className="rc-cmd-btn"
                style={{ borderColor: "#fa8c16", color: "#fa8c16" }}
              >
                重定位
              </Button>
              <Button
                block
                size="large"
                icon={<UndoOutlined />}
                onClick={handleReset}
                disabled={robotStatus === "空闲"}
                className="rc-cmd-btn"
              >
                重置状态
              </Button>
            </div>
          </div>
        </div>

        {/* Right column: position selector */}
        <div className="rc-right">
          <div className="rc-panel rc-positions-panel">
            <div className="rc-panel-title">目标位置</div>
            <Input
              size="middle"
              prefix={<SearchOutlined />}
              placeholder="搜索位置..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="rc-search-input"
              allowClear
            />
            <div className="rc-positions-list">
              {filteredPositions.length === 0 ? (
                <Empty description="暂无匹配的位置" style={{ marginTop: 40 }} />
              ) : (
                filteredPositions.map((pos) => (
                  <div
                    key={pos.id}
                    className={`rc-pos-item ${
                      selectedPosition === pos.id ? "rc-pos-selected" : ""
                    }`}
                    onClick={() => setSelectedPosition(pos.id)}
                  >
                    <div className="rc-pos-info">
                      <Text strong>{pos.name}</Text>
                      <div className="rc-pos-coords">
                        X: {pos.x.toFixed(2)} &nbsp; Y: {pos.y.toFixed(2)}{" "}
                        &nbsp; Z: {pos.z.toFixed(2)}
                      </div>
                    </div>
                    {selectedPosition === pos.id ? (
                      <CheckCircleOutlined className="rc-pos-checked" />
                    ) : (
                      <AimOutlined className="rc-pos-icon" />
                    )}
                  </div>
                ))
              )}
            </div>
            <div className="rc-confirm-bar">
              <div className="rc-selected-display">
                {selectedPos ? (
                  <>
                    <Text type="secondary">已选：</Text>
                    <Text strong>{selectedPos.name}</Text>
                  </>
                ) : (
                  <Text type="secondary">请选择一个目标位置</Text>
                )}
              </div>
              <Button
                type="primary"
                size="large"
                onClick={handleConfirmNav}
                disabled={!selectedPosition || robotStatus !== "空闲"}
                icon={<PlayCircleOutlined />}
              >
                确认导航
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RobotControl;
