import React, { useRef, useEffect, useCallback } from 'react';
import { useStore } from '../../store/useStore';

const GRID_SIZE = 20;
const CANVAS_SIZE = 600;

const MapCanvas2D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentMap = useStore((s) => s.currentMap);
  const positions = useStore((s) => s.positions);
  const paths = useStore((s) => s.paths);
  const selectedElementId = useStore((s) => s.selectedElementId);
  const setSelectedElementId = useStore((s) => s.setSelectedElementId);

  const drawMap = useCallback((ctx: CanvasRenderingContext2D) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    const cellSize = w / GRID_SIZE;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(w, i * cellSize);
      ctx.stroke();
    }

    // Simulated walls (like occupancy grid)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(Math.random() * GRID_SIZE);
      const y = Math.floor(Math.random() * GRID_SIZE);
      ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
    }
    // Some structured walls
    ctx.fillStyle = 'rgba(100, 150, 255, 0.15)';
    const wallCells = [
      [2, 2], [2, 3], [2, 4], [3, 2], [4, 2],
      [15, 15], [15, 16], [16, 15], [16, 16],
      [8, 5], [8, 6], [8, 7], [9, 5], [10, 5],
      [5, 12], [5, 13], [5, 14], [6, 14], [7, 14],
      [12, 3], [12, 4], [13, 3], [14, 3],
      [16, 8], [16, 9], [17, 8], [18, 8],
      [3, 16], [3, 17], [4, 16], [5, 16],
    ];
    for (const [x, y] of wallCells) {
      ctx.fillRect(x * cellSize, y * cellSize, cellSize - 1, cellSize - 1);
    }

    // Draw positions
    positions.forEach((pos) => {
      const px = ((pos.x + 10) / 20) * w;
      const py = ((10 - pos.y) / 20) * h;
      const isSelected = selectedElementId === pos.id;

      // Arrow marker
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = isSelected ? '#ff4d4f' : '#1677ff';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Direction indicator
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(6, -5);
      ctx.lineTo(6, 5);
      ctx.closePath();
      ctx.fillStyle = isSelected ? '#ff4d4f' : '#1677ff';
      ctx.fill();
      ctx.restore();

      // Label
      ctx.fillStyle = '#e6edf3';
      ctx.font = '11px sans-serif';
      ctx.fillText(pos.name, px + 10, py + 4);
    });

    // Draw paths
    paths.forEach((path) => {
      const isSelected = selectedElementId === path.id;
      ctx.strokeStyle = isSelected ? '#ff4d4f' : '#52c41a';
      ctx.lineWidth = isSelected ? 3 : 2;

      ctx.beginPath();
      ctx.moveTo(((parseFloat(path.positionA.split('_')[1] || '0') - 10) / 20) * w || w / 3,
        ((10 - parseFloat(path.positionA.split('_')[2] || '0')) / 20) * h || h / 2);
      ctx.lineTo(((parseFloat(path.positionB.split('_')[1] || '0') - 10) / 20) * w || w * 2 / 3,
        ((10 - parseFloat(path.positionB.split('_')[2] || '0')) / 20) * h || h / 3);
      ctx.stroke();
    });

    // Corner decorations
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }, [positions, paths, selectedElementId, currentMap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawMap(ctx);
  }, [drawMap]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicked on a position
    const pos = useStore.getState().positions;
    for (const p of pos) {
      const px = ((p.x + 10) / 20) * canvas.width;
      const py = ((10 - p.y) / 20) * canvas.height;
      const dist = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
      if (dist < 10) {
        setSelectedElementId(p.id);
        useStore.getState().setSelectedElementType('position');
        return;
      }
    }

    // Check paths
    setSelectedElementId(null);
    useStore.getState().setSelectedElementType(null);
  };

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      onClick={handleCanvasClick}
      style={{
        width: '100%',
        height: '100%',
        cursor: 'pointer',
        borderRadius: 8,
      }}
    />
  );
};

export default MapCanvas2D;
