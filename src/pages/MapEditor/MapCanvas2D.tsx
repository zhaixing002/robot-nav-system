import React, {
  useRef,
  useEffect,
  useCallback,
  useState,
  useMemo,
} from "react";
import { useStore } from "../../store/useStore";

// Detect system dark mode preference
function useIsDarkMode(): boolean {
  const [isDark, setIsDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDark;
}

// Seeded random for deterministic map per map ID
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Generate wall blocks: array of {x, y, w, h} in world coords
function generateWalls(
  seed: number
): { x: number; y: number; w: number; h: number }[] {
  const rand = seededRandom(seed);
  const walls: { x: number; y: number; w: number; h: number }[] = [];

  // Outer boundary (4 thick wall segments)
  walls.push({ x: -10, y: -9.5, w: 20, h: 0.5 }); // bottom
  walls.push({ x: 9.5, y: -9, w: 0.5, h: 18 }); // right
  walls.push({ x: -10, y: 9, w: 20, h: 0.5 }); // top
  walls.push({ x: -10, y: -9, w: 0.5, h: 18 }); // left

  const numRooms = 4 + Math.floor(rand() * 3);
  const roomRects: { x: number; y: number; w: number; h: number }[] = [];

  for (let i = 0; i < numRooms; i++) {
    const rw = 2 + rand() * 3.5;
    const rh = 1.5 + rand() * 3;
    const rx = -8 + rand() * 14;
    const ry = -8 + rand() * 14;

    let overlap = false;
    for (const r of roomRects) {
      if (
        rx < r.x + r.w + 2 &&
        rx + rw + 2 > r.x &&
        ry < r.y + r.h + 2 &&
        ry + rh + 2 > r.y
      ) {
        overlap = true;
        break;
      }
    }
    if (overlap) continue;
    roomRects.push({ x: rx, y: ry, w: rw, h: rh });

    // Room walls as thin blocks
    const doorT = 0.25 + rand() * 0.5;
    const doorW = 0.8;
    const wallEdge = 0.25;

    // Choose which wall has the door
    const doorWall = Math.floor(rand() * 4);
    for (let w = 0; w < 4; w++) {
      if (w === doorWall) {
        // Wall with door gap
        const leftPart = doorT * (w < 2 ? rw : rh);
        const rightPart =
          (1 - doorT - doorW / (w < 2 ? rw : rh)) * (w < 2 ? rw : rh);

        switch (w) {
          case 0: // bottom
            if (leftPart > 0.3)
              walls.push({ x: rx, y: ry - wallEdge, w: leftPart, h: wallEdge });
            if (rightPart > 0.3)
              walls.push({
                x: rx + rw - rightPart,
                y: ry - wallEdge,
                w: rightPart,
                h: wallEdge,
              });
            break;
          case 1: // top
            if (leftPart > 0.3)
              walls.push({
                x: rx,
                y: ry + rh - wallEdge,
                w: leftPart,
                h: wallEdge,
              });
            if (rightPart > 0.3)
              walls.push({
                x: rx + rw - rightPart,
                y: ry + rh - wallEdge,
                w: rightPart,
                h: wallEdge,
              });
            break;
          case 2: // left
            if (leftPart > 0.3)
              walls.push({ x: rx - wallEdge, y: ry, w: wallEdge, h: leftPart });
            if (rightPart > 0.3)
              walls.push({
                x: rx - wallEdge,
                y: ry + rh - rightPart,
                w: wallEdge,
                h: rightPart,
              });
            break;
          case 3: // right
            if (leftPart > 0.3)
              walls.push({
                x: rx + rw - wallEdge,
                y: ry,
                w: wallEdge,
                h: leftPart,
              });
            if (rightPart > 0.3)
              walls.push({
                x: rx + rw - wallEdge,
                y: ry + rh - rightPart,
                w: wallEdge,
                h: rightPart,
              });
            break;
        }
      } else {
        // Full wall segment
        switch (w) {
          case 0:
            walls.push({ x: rx, y: ry - wallEdge, w: rw, h: wallEdge });
            break;
          case 1:
            walls.push({ x: rx, y: ry + rh - wallEdge, w: rw, h: wallEdge });
            break;
          case 2:
            walls.push({ x: rx - wallEdge, y: ry, w: wallEdge, h: rh });
            break;
          case 3:
            walls.push({ x: rx + rw - wallEdge, y: ry, w: wallEdge, h: rh });
            break;
        }
      }
    }
  }

  // Interior obstacles
  for (let i = 0; i < 2 + Math.floor(rand() * 4); i++) {
    const ox = -8 + rand() * 16;
    const oy = -8 + rand() * 16;
    const ow = 0.3 + rand() * 0.8;
    const oh = 0.3 + rand() * 0.8;
    walls.push({ x: ox, y: oy, w: ow, h: oh });
  }

  return walls;
}

interface MapCanvas2DProps {
  resetViewKey?: number;
}

const MapCanvas2D: React.FC<MapCanvas2DProps> = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentMap = useStore((s) => s.currentMap);
  const isDarkMode = useIsDarkMode();
  const positions = useStore((s) => s.positions);
  const paths = useStore((s) => s.paths);
  const selectedElementId = useStore((s) => s.selectedElementId);
  const setSelectedElementId = useStore((s) => s.setSelectedElementId);

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  const wallBlocks = useMemo(() => {
    const seed = currentMap
      ? currentMap.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
      : 0;
    return generateWalls(seed);
  }, [currentMap]);

  const drawMap = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Background
      ctx.fillStyle = isDarkMode ? "#1a1a2e" : "#e8ecf1";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(scale, scale);

      // Map to canvas: [-10, 10] → [0, canvas]
      const mx = (v: number) => ((v + 10) / 20) * w;
      const my = (v: number) => ((10 - v) / 20) * h;
      const mw = (v: number) => (v / 20) * w;
      const mh = (v: number) => (v / 20) * h;

      // Floor grid
      ctx.strokeStyle = isDarkMode
        ? "rgba(255, 255, 255, 0.06)"
        : "rgba(0, 0, 0, 0.07)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 20; i++) {
        ctx.beginPath();
        ctx.moveTo(i * (w / 20), 0);
        ctx.lineTo(i * (w / 20), h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * (h / 20));
        ctx.lineTo(w, i * (h / 20));
        ctx.stroke();
      }

      // Wall blocks
      ctx.fillStyle = "rgba(100, 150, 255, 0.25)";
      ctx.strokeStyle = "rgba(100, 180, 255, 0.5)";
      ctx.lineWidth = 1;
      for (const wall of wallBlocks) {
        const x = mx(wall.x);
        const y = my(wall.y + wall.h);
        const ww = mw(wall.w);
        const wh = mh(wall.h);
        ctx.fillRect(x, y, ww, wh);
        ctx.strokeRect(x, y, ww, wh);
      }

      // Draw positions
      positions.forEach((pos) => {
        const px = mx(pos.x);
        const py = my(pos.y);
        const isSelected = selectedElementId === pos.id;

        ctx.save();
        ctx.translate(px, py);
        ctx.fillStyle = isSelected ? "#ff4d4f" : "#1677ff";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(13, 0);
        ctx.lineTo(6, -6);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fillStyle = isSelected ? "#ff4d4f" : "#1677ff";
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = isDarkMode ? "#e6edf3" : "#333";
        ctx.font = "11px sans-serif";
        ctx.fillText(pos.name, px + 10, py + 4);
      });

      // Draw paths
      paths.forEach((path) => {
        const isSelected = selectedElementId === path.id;
        ctx.strokeStyle = isSelected ? "#ff4d4f" : "#52c41a";
        ctx.lineWidth = isSelected ? 3 : 2;

        const ax = mx(parseFloat(path.positionA.split("_")[1] || "0"));
        const ay = my(parseFloat(path.positionA.split("_")[2] || "0"));
        const bx = mx(parseFloat(path.positionB.split("_")[1] || "0"));
        const by = my(parseFloat(path.positionB.split("_")[2] || "0"));

        ctx.beginPath();
        ctx.moveTo(ax || w / 3, ay || h / 2);
        ctx.lineTo(bx || (w * 2) / 3, by || h / 3);
        ctx.stroke();
      });

      ctx.restore();

      // === Coordinate axes (drawn outside transform, bottom-left corner) ===
      const axisLen = 60;
      const originX = 24;
      const originY = h - 24;

      // X axis (red, pointing right)
      ctx.save();
      ctx.strokeStyle = "#ff4d4f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + axisLen, originY);
      ctx.stroke();
      // X arrowhead
      ctx.fillStyle = "#ff4d4f";
      ctx.beginPath();
      ctx.moveTo(originX + axisLen + 8, originY);
      ctx.lineTo(originX + axisLen, originY - 5);
      ctx.lineTo(originX + axisLen, originY + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ff4d4f";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("X", originX + axisLen + 10, originY + 4);
      ctx.restore();

      // Y axis (green, pointing up)
      ctx.save();
      ctx.strokeStyle = "#52c41a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX, originY - axisLen);
      ctx.stroke();
      ctx.fillStyle = "#52c41a";
      ctx.beginPath();
      ctx.moveTo(originX, originY - axisLen - 8);
      ctx.lineTo(originX - 5, originY - axisLen);
      ctx.lineTo(originX + 5, originY - axisLen);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#52c41a";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("Y", originX - 4, originY - axisLen - 8);
      ctx.restore();

      // Z axis (blue, pointing diagonally up-right to suggest depth)
      ctx.save();
      ctx.strokeStyle = "#1677ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + axisLen * 0.5, originY - axisLen * 0.5);
      ctx.stroke();
      ctx.fillStyle = "#1677ff";
      ctx.beginPath();
      ctx.moveTo(originX + axisLen * 0.5 + 8, originY - axisLen * 0.5 - 4);
      ctx.lineTo(originX + axisLen * 0.5 - 2, originY - axisLen * 0.5 - 2);
      ctx.lineTo(originX + axisLen * 0.5, originY - axisLen * 0.5 + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1677ff";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("Z", originX + axisLen * 0.5 + 10, originY - axisLen * 0.5);
      ctx.restore();

      // Axis labels (small units)
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.font = "9px sans-serif";
      // X ticks
      for (let i = 1; i <= 5; i++) {
        const tx = originX + (axisLen / 5) * i;
        ctx.fillRect(tx - 0.5, originY - 3, 1, 6);
      }
      // Y ticks
      for (let i = 1; i <= 5; i++) {
        const ty = originY - (axisLen / 5) * i;
        ctx.fillRect(originX - 3, ty - 0.5, 6, 1);
      }
      ctx.restore();

      // Canvas info badges
      ctx.fillStyle = isDarkMode
        ? "rgba(255, 255, 255, 0.12)"
        : "rgba(0, 0, 0, 0.08)";
      ctx.font = "10px sans-serif";
      ctx.fillText("Grid Map", 16, 20);
    },
    [positions, paths, selectedElementId, offset, scale, wallBlocks, isDarkMode]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawMap(ctx);
  }, [drawMap]);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    setScale((prev) => {
      const newScale = Math.max(0.3, Math.min(5, prev * zoomFactor));
      setOffset((o) => ({
        x: mouseX - (mouseX - o.x) * (newScale / prev),
        y: mouseY - (mouseY - o.y) * (newScale / prev),
      }));
      return newScale;
    });
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const pos = useStore.getState().positions;
      for (const p of pos) {
        const px = ((p.x + 10) / 20) * canvas.width * scale + offset.x;
        const py = ((10 - p.y) / 20) * canvas.height * scale + offset.y;
        const dist = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
        if (dist < 10 * scale) return;
      }

      setIsDragging(true);
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        ox: offset.x,
        oy: offset.y,
      };
    },
    [offset, scale]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDragging) return;
      setOffset({
        x: dragStart.current.ox + (e.clientX - dragStart.current.x),
        y: dragStart.current.oy + (e.clientY - dragStart.current.y),
      });
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pos = useStore.getState().positions;
    for (const p of pos) {
      const px = ((p.x + 10) / 20) * canvas.width * scale + offset.x;
      const py = ((10 - p.y) / 20) * canvas.height * scale + offset.y;
      const dist = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
      if (dist < 10 * scale) {
        setSelectedElementId(p.id);
        useStore.getState().setSelectedElementType("position");
        return;
      }
    }

    setSelectedElementId(null);
    useStore.getState().setSelectedElementType(null);
  };

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={600}
      onClick={handleCanvasClick}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{
        width: "100%",
        height: "100%",
        cursor: isDragging ? "grabbing" : "grab",
        borderRadius: 8,
      }}
    />
  );
};

export default MapCanvas2D;
