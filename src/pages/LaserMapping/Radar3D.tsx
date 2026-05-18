import React, { useRef, useEffect, useCallback, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useStore } from '../../store/useStore';

const Radar3D: React.FC<{ isMapping: boolean }> = ({ isMapping }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const beamRef = useRef<THREE.Line | null>(null);
  const robotRef = useRef<THREE.Group | null>(null);
  const animRef = useRef<number>(0);
  const controlsRef = useRef<OrbitControls | null>(null);
  const updateTf = useStore((s) => s.updateTf);

  const [isDarkMode, setIsDarkMode] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const darkModeRef = useRef(isDarkMode);
  useEffect(() => { darkModeRef.current = isDarkMode; }, [isDarkMode]);

  const generatePointCloud = useCallback((angleOffset: number, darkMode?: boolean) => {
    if (!sceneRef.current) return;
    const isDark = darkMode ?? true;
    const positions: number[] = [];
    const colors: number[] = [];

    // Generate walls at various distances
    for (let i = 0; i < 360; i += 1.5) {
      const angle = (i * Math.PI) / 180 + angleOffset;
      // Create irregular wall shapes
      const noise = Math.sin(i * 0.5) * 0.3 + Math.cos(i * 0.3) * 0.2;
      const dist = 3 + Math.sin(i * 0.2) * 0.5 + Math.sin(i * 0.7) * 0.3 + noise * 0.3;

      const heightNoise = (Math.random() - 0.5) * 1.5;
      for (let h = -0.5; h < 1; h += 0.15) {
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        const y = h + heightNoise * 0.15;

        positions.push(x, y, z);

        // Light blue point cloud
        const intensity = 1 - dist / 6;
        const bright = 0.4 + intensity * 0.6;
        if (isDark) {
          colors.push(0.2 * bright, 0.5 * bright, 0.9 * bright);
        } else {
          colors.push(0.15 * bright, 0.4 * bright, 0.8 * bright);
        }
      }
    }

    // Floor points
    for (let i = 0; i < 800; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * 5;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      positions.push(x, -0.5, z);
      // Floor points slightly darker blue
      const floorBright = 0.2 + (1 - d / 5) * 0.3;
      if (isDark) {
        colors.push(0.15 * floorBright, 0.35 * floorBright, 0.7 * floorBright);
      } else {
        colors.push(0.1 * floorBright, 0.3 * floorBright, 0.6 * floorBright);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isDark ? 0.04 : 0.06,
      vertexColors: true,
      transparent: true,
      opacity: isDark ? 0.9 : 0.7,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    if (pointsRef.current) {
      sceneRef.current.remove(pointsRef.current);
      pointsRef.current.geometry.dispose();
    }
    const points = new THREE.Points(geometry, material);
    pointsRef.current = points;
    sceneRef.current.add(points);
  }, []);

  const updateBeam = useCallback((angle: number) => {
    if (!sceneRef.current) return;
    const beamLength = 5;
    const points: THREE.Vector3[] = [];
    for (let t = 0; t <= 1; t += 0.02) {
      const r = t * beamLength * (0.8 + Math.random() * 0.4);
      const noiseX = (Math.random() - 0.5) * 0.1;
      const noiseZ = (Math.random() - 0.5) * 0.1;
      points.push(
        new THREE.Vector3(
          Math.cos(angle) * r + noiseX,
          (Math.random() - 0.5) * 0.3,
          Math.sin(angle) * r + noiseZ
        )
      );
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: 0x00ccff,
      transparent: true,
      opacity: 0.3,
    });
    if (beamRef.current) {
      sceneRef.current.remove(beamRef.current);
      beamRef.current.geometry.dispose();
    }
    const beam = new THREE.Line(geometry, material);
    beamRef.current = beam;
    sceneRef.current.add(beam);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDarkMode ? 0x0a0a1a : 0xe4e7ed);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 50);
    camera.position.set(5, 4, 5);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 15;
    controls.minDistance = 2;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // Grid
    const gridHelper = new THREE.GridHelper(12, 20, isDarkMode ? 0x1a5a8a : 0x8899bb, isDarkMode ? 0x0d3a5a : 0xbbccdd);
    scene.add(gridHelper);

    // Ambient light
    const ambient = new THREE.AmbientLight(isDarkMode ? 0x222244 : 0x8888aa, isDarkMode ? 1 : 0.8);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(isDarkMode ? 0x4488ff : 0x88bbff, isDarkMode ? 1 : 0.8);
    dirLight.position.set(5, 10, 5);
    scene.add(dirLight);

    // Robot model
    const robotGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x4488ff, metalness: 0.6, roughness: 0.3 })
    );
    robotGroup.add(body);
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.2, 0.15, 16),
      new THREE.MeshStandardMaterial({ color: 0x66aaff, metalness: 0.4, roughness: 0.4 })
    );
    top.position.y = 0.17;
    robotGroup.add(top);
    // Lidar sensor
    const sensor = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 0.5 })
    );
    sensor.position.y = 0.25;
    robotGroup.add(sensor);

    scene.add(robotGroup);
    robotRef.current = robotGroup;

    // Initial point cloud
    generatePointCloud(0);

    let angle = 0;
    const animate = () => {
      animRef.current = requestAnimationFrame(animate);

      angle += 0.008;
      if (isMapping) {
        generatePointCloud(angle, darkModeRef.current);
        updateBeam(angle);

        // Update TF coordinates with varying values
        updateTf(
          parseFloat((Math.sin(angle * 0.3) * 0.5).toFixed(2)),
          parseFloat((Math.cos(angle * 0.2) * 0.5).toFixed(2)),
          parseFloat((Math.sin(angle * 0.1) * 0.1).toFixed(2)),
          parseFloat(((angle * 180 / Math.PI) % 360).toFixed(1))
        );

        if (sensor) {
          sensor.position.y = 0.25 + Math.sin(angle * 3) * 0.03;
        }
      }

      if (robotRef.current) {
        robotRef.current.rotation.y += 0.005;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      if (container && renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      if (pointsRef.current) {
        pointsRef.current.geometry.dispose();
      }
      if (beamRef.current) {
        beamRef.current.geometry.dispose();
      }
    };
  }, [isMapping, generatePointCloud, updateBeam, updateTf]);

  // React to system color scheme changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
      if (sceneRef.current) {
        sceneRef.current.background = new THREE.Color(e.matches ? 0x0a0a1a : 0xe4e7ed);
      }
      // Regenerate point cloud with new theme colors
      generatePointCloud(0, e.matches);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [generatePointCloud]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', position: 'relative' }}
    />
  );
};

export default Radar3D;
