import React, { useState } from 'react';
import { Button, Modal, Select, Typography, Space, message, Empty, Popconfirm, Input } from 'antd';
import {
  FolderOpenOutlined, SaveOutlined, DeleteOutlined, CloudDownloadOutlined,
  ReloadOutlined, FileOutlined, ExperimentOutlined,
  AimOutlined, ClearOutlined, UndoOutlined,
  MinusOutlined, DragOutlined,
  DownloadOutlined, FileTextOutlined,
} from '@ant-design/icons';
import { useStore } from '../../store/useStore';
import MapCanvas2D from './MapCanvas2D';
import PropertyPanel from './PropertyPanel';
import './MapEditor.css';

const { Text } = Typography;

const MapEditor: React.FC = () => {
  const {
    currentMap, setCurrentMap, mapList, setSelectedElementId,
    setSelectedElementType, positions, paths,
    addPosition, addPath, robotList, updateMapName,
  } = useStore();

  const [openMapModal, setOpenMapModal] = useState(false);
  const [distModalOpen, setDistModalOpen] = useState(false);
  const [selectedRobot, setSelectedRobot] = useState<string | undefined>(undefined);
  const [drawMode, setDrawMode] = useState<'position' | 'line' | 'curve' | null>(null);
  const [resetViewKey, setResetViewKey] = useState(0);

  // Save map modal
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveMapName, setSaveMapName] = useState('');

  // File management
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [fileType, setFileType] = useState<'PGM' | 'PCD' | 'YAML' | 'CSV'>('PGM');
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; type: string; date: string }[]>([]);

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

  const handleSaveMap = () => {
    if (!currentMap) return;
    updateMapName(currentMap.id, saveMapName);
    message.success('地图保存成功');
    setSaveModalOpen(false);
  };

  const handleOpenSaveModal = () => {
    if (!currentMap) return;
    setSaveMapName(currentMap.name);
    setSaveModalOpen(true);
  };

  const handleDeleteMap = () => {
    setCurrentMap(null);
    message.success('地图已删除');
  };

  const fileTypes: ('PGM' | 'PCD' | 'YAML' | 'CSV')[] = ['PGM', 'PCD', 'YAML', 'CSV'];
  const typeLabels: Record<string, string> = { PGM: 'PGM', PCD: 'PCD', YAML: 'YAML', CSV: 'CSV' };

  const handleUploadFile = () => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const fileName = `${fileType}_${dateStr}_${String(uploadedFiles.length + 1).padStart(2, '0')}.${fileType.toLowerCase()}`;
    setUploadedFiles((prev) => [...prev, { name: fileName, type: fileType, date: dateStr }]);
    message.success(`${fileType}文件上传成功`);
  };

  const handleDownloadFile = (fileName: string) => {
    message.success(`正在下载: ${fileName}`);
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
    message.success(`已添加${mode === 'position' ? '位置' : mode === 'line' ? '直线路径' : '曲线路径'}`);
  };

  return (
    <div className="editor-page">
      <div className="editor-body">
        {/* Canvas area with floating toolbar */}
        <div className="editor-canvas">
          {/* Floating toolbar */}
          <div className="editor-float-bar">
            <div className="float-bar-title">
              <span className="float-bar-icon">🗺</span>
              <span>地图编辑器</span>
            </div>
            <div className="float-bar-divider" />
            <div className="float-bar-group">
              <Button size="small" type="primary" icon={<FolderOpenOutlined />} onClick={() => setOpenMapModal(true)}>打开</Button>
              <Button size="small" icon={<SaveOutlined />} disabled={!currentMap} onClick={handleOpenSaveModal}>保存</Button>
              <Button size="small" icon={<CloudDownloadOutlined />} disabled={!currentMap} onClick={() => setDistModalOpen(true)}>下发</Button>
            </div>
            <div className="float-bar-divider" />
            <div className="float-bar-group">
              <Button size="small"
                type={drawMode === 'position' ? 'primary' : 'default'}
                icon={<AimOutlined />}
                onClick={() => handleDrawToolClick('position')}
              >位置</Button>
              <Button size="small"
                type={drawMode === 'line' ? 'primary' : 'default'}
                icon={<MinusOutlined />}
                onClick={() => handleDrawToolClick('line')}
              >直线</Button>
              <Button size="small"
                type={drawMode === 'curve' ? 'primary' : 'default'}
                icon={<DragOutlined />}
                onClick={() => handleDrawToolClick('curve')}
              >曲线</Button>
            </div>
            <div className="float-bar-divider" />
            <div className="float-bar-group">
              <Button size="small" icon={<ReloadOutlined />}>刷新</Button>
              <Button size="small" icon={<ExperimentOutlined />}>PCD</Button>
              <Button size="small" icon={<ClearOutlined />}>清除</Button>
              <Button size="small" icon={<UndoOutlined />} onClick={() => setResetViewKey((k) => k + 1)}>还原</Button>
            </div>
            <div style={{ flex: 1 }} />
            <div className="float-bar-divider" />
            <div className="float-bar-group">
              <Button size="small" icon={<FileOutlined />} onClick={() => setFileModalOpen(true)}>文件</Button>
              <Popconfirm
                title="确认删除此地图？"
                onConfirm={handleDeleteMap}
                okText="确认"
                cancelText="取消"
                disabled={!currentMap}
              >
                <Button size="small" danger icon={<DeleteOutlined />} disabled={!currentMap}>删除</Button>
              </Popconfirm>
            </div>
          </div>

          {/* Canvas */}
          <div className="canvas-wrapper">
            <MapCanvas2D key={resetViewKey} />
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

      {/* Save Map Modal */}
      <Modal
        title="保存地图"
        open={saveModalOpen}
        onCancel={() => setSaveModalOpen(false)}
        onOk={handleSaveMap}
        okText="保存"
        cancelText="取消"
      >
        <div style={{ margin: '16px 0' }}>
          <Text strong>地图名称：</Text>
          <Input
            style={{ marginTop: 8 }}
            value={saveMapName}
            onChange={(e) => setSaveMapName(e.target.value)}
          />
        </div>
      </Modal>

      {/* File Management Modal */}
      <Modal
        title="文件管理"
        open={fileModalOpen}
        onCancel={() => setFileModalOpen(false)}
        footer={null}
        width={520}
      >
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {fileTypes.map((t) => (
            <Button
              key={t}
              type={fileType === t ? 'primary' : 'default'}
              onClick={() => setFileType(t)}
            >
              {t}
            </Button>
          ))}
        </div>
        <Button
          type="primary"
          icon={<FileTextOutlined />}
          onClick={handleUploadFile}
          block
          style={{ marginBottom: 16 }}
        >
          选择{typeLabels[fileType]}文件上传
        </Button>
        {uploadedFiles.length > 0 && (
          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>当前文件：</Text>
            {uploadedFiles.map((f, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: 6,
                  marginBottom: 6,
                }}
              >
                <div>
                  <Text>{f.name}</Text>
                  <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>{f.type} · {f.date}</div>
                </div>
                <Button
                  type="link"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownloadFile(f.name)}
                >
                  下载
                </Button>
              </div>
            ))}
          </div>
        )}
        {uploadedFiles.length === 0 && (
          <Text type="secondary">暂无文件，请上传</Text>
        )}
      </Modal>
    </div>
  );
};

export default MapEditor;
