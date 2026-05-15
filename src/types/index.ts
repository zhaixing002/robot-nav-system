export interface MapInfo {
  id: string;
  name: string;
  deviceType: string;
  createdAt: string;
}

export interface Position {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  action: string;
  type: string;
  autoPlay: boolean;
  obstacleAvoidance: boolean;
  contentZh: string;
  contentEn: string;
}

export interface PathData {
  id: string;
  name: string;
  type: 'line' | 'curve';
  positionA: string;
  positionB: string;
  direction: string;
  linearSpeed: number;
  angularSpeed: number;
  description: string;
}

export interface LocationCode {
  id: string;
  name: string;
  code: string;
}

export interface RobotInfo {
  id: string;
  name: string;
}

export type EditorElementType = 'position' | 'path' | 'curve' | 'locationCode' | 'guideLine' | null;

export interface EditorElement {
  id: string;
  type: EditorElementType;
  name: string;
  data: Position | PathData | LocationCode;
}
