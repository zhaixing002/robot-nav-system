import React, { useState } from 'react';
import { Button, Tree, Modal, Select, Typography, Space, message, Empty } from 'antd';
import {
  ArrowLeftOutlined, FolderOpenOutlined, SaveOutlined, DeleteOutlined, CloudDownloadOutlined,
  ReloadOutlined, FileOutlined, ExperimentOutlined,
  AimOutlined, EyeInvisibleOutlined, DashboardOutlined,
  ClearOutlined, UndoOutlined,
  MinusOutlined, DragOutlined, NodeIndexOutlined, DashOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import MapCanvas2D from './MapCanvas2D';
import PropertyPanel from './PropertyPanel';
import './MapEditor.css';

const { Text } = Typography;

const MapEditor: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentMap, setCurrentMap, mapList, setSelectedElementId,
    setSelectedElementType, positions, paths, locationCodes,
    addPosition, addPath, robotList,
  } = useStore();

  const [openMapModal, setOpenMapModal] = useState(false);
  const [distModalOpen, setDistModalOpen] = useState(false);
  const [selectedRobot, setSelectedRobot] = useState<string | undefined>(undefined);
  const [drawMode, setDrawMode] = useState<'position' | 'line' | 'curve' | 'locationCode' | 'guideLine' | null>(null);

  // Tree data
  const treeData = currentMap
    ? [
      {
        title: currentMap.name,
        key: 'root',
        children: [
          {
            title: '位置',
            key: 'positions',
            children: positions.map((p) => ({
              title: p.name,
              key: p.id,
              isLeaf: true,
            })),
          },
          {
            title: '路径',
            key: 'paths',
            children: paths.map((p) => ({
              title: p.name,
              key: p.id,
              isLeaf: true,
            })),
          },
          {
            title: '定位码',
            key: 'codes',
            children: locationCodes.map((c) => ({
              title: c.name,
              key: c.id,
              isLeaf: true,
            })),
          },
        ],
      },
    ]
    : [];

  const handleTreeSelect = (keys: React.Key[]) => {
    const key = keys[0] as string;
    if (!key || key === 'root' || key === 'positions' || key === 'paths' || key === 'codes') {
      setSelectedElementId(null);
      setSelectedElementType(null);
      return;
    }
    // Check if it's a position or path
    if (positions.some((p) => p.id === key)) {
      setSelectedElementId(key);
      setSelectedElementType('position');
    } else if (paths.some((p) => p.id === key)) {
      setSelectedElementId(key);
      setSelectedElementType('path');
    } else {
      setSelectedElementId(key);
    }
  };

  const handleOpenMap = (mapId: string) => {
    const map = mapList.find((m) => m.id === mapId);
    if (map) {
      setCurrentMap(map);
      setOpenMapModal(false);
    }
  };

  const handleDistribute = () => {
    if (!selectedRobot) {
      message.warning('请选择机器人');
      return;
    }
    message.success('地图下发成功');
    setDistModalOpen(false);
  };

  const handleDrawToolClick = (mode: typeof drawMode) => {
    if (drawMode === mode) {
      setDrawMode(null);
      return;
    }
    setDrawMode(mode);
    if (!currentMap) {
      message.info('请先打开地图');
      return;
    }
    // Add a sample element
    const id = `${mode}_${Date.now()}`;
    if (mode === 'position') {
      addPosition({
        id,
        name: `位置${positions.length + 1}`,
        x: Math.random() * 20 - 10,
        y: Math.random() * 20 - 10,
        z: 0,
        yaw: 0,
        action: '开心',
        type: '停靠点',
        autoPlay: false,
        obstacleAvoidance: true,
        contentZh: '',
        contentEn: '',
      });
    } else if (mode === 'line' || mode === 'curve') {
      addPath({
        id,
        name: `路径${paths.length + 1}`,
        type: mode === 'line' ? 'line' : 'curve',
        positionA: positions[0]?.id || '',
        positionB: positions[positions.length - 1]?.id || '',
        direction: '正向',
        linearSpeed: 0.5,
        angularSpeed: 0.3,
        description: '',
      });
    }
    message.success(`已添加${mode === 'position' ? '位置' : mode === 'line' ? '直线路径' : mode === 'curve' ? '曲线路径' : mode === 'locationCode' ? '定位码' : '辅助线'}`);
  };

  return (
    <div className="editor-page">
      {/* Main content area */}
      <div className="editor-body">
        {/* Left tree */}
        <div className="editor-tree">
          <div className="editor-tree-header">
            <Button
              className="tree-back-btn"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/')}
            />
            {currentMap && <div className="editor-tree-title">地图信息</div>}
          </div>
          {currentMap ? (
            <>
              <Tree
                treeData={treeData}
                defaultExpandAll
                onSelect={handleTreeSelect}
                showIcon
              />
            </>
          ) : (
            <div className="editor-tree-empty">
              <Text type="secondary">请打开地图</Text>
            </div>
          )}
        </div>

        {/* Center: toolbar + canvas */}
        <div className="editor-center">
          {/* Toolbar buttons */}
          <div className="editor-toolbar">
            <Space wrap>
              <Button type="primary" icon={<FolderOpenOutlined />} onClick={() => setOpenMapModal(true)}>打开地图</Button>
              <Button className="btn-save" icon={<SaveOutlined />} disabled={!currentMap}>保存地图</Button>
              <Button danger icon={<DeleteOutlined />} disabled={!currentMap}>删除地图</Button>
              <Button type="primary" icon={<CloudDownloadOutlined />} disabled={!currentMap} onClick={() => setDistModalOpen(true)}>下发地图</Button>
              <Button icon={<ReloadOutlined />}>刷新地图</Button>
              <Button icon={<FileOutlined />}>文件管理</Button>
              <Button className="btn-render" icon={<ExperimentOutlined />}>渲染PCD</Button>
              <Button icon={<AimOutlined />}>显示名称</Button>
              <Button icon={<EyeInvisibleOutlined />}>隐藏定位码</Button>
              <Button icon={<DashboardOutlined />}>隐藏辅助线</Button>
              <Button icon={<NodeIndexOutlined />}>移动到目标点</Button>
              <Button danger icon={<ClearOutlined />}>清除运动路径</Button>
              <Button icon={<UndoOutlined />}>还原视图</Button>
            </Space>
          </div>

          {/* Draw tools */}
          <div className="editor-draw-tools">
            <Button
              type={drawMode === 'position' ? 'primary' : 'default'}
              icon={<AimOutlined />}
              onClick={() => handleDrawToolClick('position')}
            >
              位置
            </Button>
            <Button
              type={drawMode === 'line' ? 'primary' : 'default'}
              className={drawMode === 'line' ? 'draw-btn-line' : ''}
              icon={<MinusOutlined />}
              onClick={() => handleDrawToolClick('line')}
            >
              直线
            </Button>
            <Button
              type={drawMode === 'curve' ? 'primary' : 'default'}
              className={drawMode === 'curve' ? 'draw-btn-curve' : ''}
              icon={<DragOutlined />}
              onClick={() => handleDrawToolClick('curve')}
            >
              曲线
            </Button>
            <Button
              type={drawMode === 'locationCode' ? 'primary' : 'default'}
              className={drawMode === 'locationCode' ? 'draw-btn-code' : ''}
              icon={<NodeIndexOutlined />}
              onClick={() => handleDrawToolClick('locationCode')}
            >
              定位码
            </Button>
            <Button
              type={drawMode === 'guideLine' ? 'primary' : 'default'}
              icon={<DashOutlined />}
              onClick={() => handleDrawToolClick('guideLine')}
            >
              辅助线
            </Button>
          </div>

          {/* Canvas */}
          <div className="editor-canvas">
            <div className="canvas-wrapper">
              <MapCanvas2D />
              <div className="coord-box coord-tl">
                <span className="coord-x">X: 0.00</span>
                <span className="coord-y">Y: 0.00</span>
              </div>
              <div className="coord-box coord-br">
                <span className="coord-x">X: 20.00</span>
                <span className="coord-y">Y: 20.00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right property panel */}
        <div className="editor-property">
          <PropertyPanel />
        </div>
      </div>

      {/* Open Map Modal */}
      <Modal
        title="打开地图"
        open={openMapModal}
        onCancel={() => setOpenMapModal(false)}
        footer={null}
      >
        {mapList.length === 0 ? (
          <Empty description="暂无地图数据，请先在建图页面创建地图" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {mapList.map((map) => (
              <div
                key={map.id}
                className="map-list-item"
                onClick={() => handleOpenMap(map.id)}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>{map.name}</div>
                  <div className="map-list-item-sub">
                    {map.deviceType} · {new Date(map.createdAt).toLocaleString()}
                  </div>
                </div>
                <Button type="link">打开</Button>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Distribute Map Modal */}
      <Modal
        title="下发地图"
        open={distModalOpen}
        onCancel={() => setDistModalOpen(false)}
        onOk={handleDistribute}
        okText="下发"
        okButtonProps={{ style: { background: '#1677ff' } }}
        cancelText="取消"
      >
        <div style={{ margin: '16px 0' }}>
          <Text strong>选择机器人：</Text>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder="请选择机器人"
            value={selectedRobot}
            onChange={setSelectedRobot}
            options={robotList.map((r) => ({ label: r.name, value: r.id }))}
          />
        </div>
      </Modal>
    </div>
  );
};

export default MapEditor;
