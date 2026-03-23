import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Box, Plane, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Simulation Configuration
const NUM_RAYS = 120; // 360 degrees, ray every 3 degrees
const MAX_RANGE = 15;

const walls = [
    // Outer walls
    { position: [0, 1, -10], size: [20, 2, 1] },
    { position: [0, 1, 10], size: [20, 2, 1] },
    { position: [-10, 1, 0], size: [1, 2, 20] },
    { position: [10, 1, 0], size: [1, 2, 20] },
    // Inner obstacles
    { position: [-3, 1, -3], size: [4, 2, 1] },
    { position: [4, 1, 2], size: [2, 2, 6] },
    { position: [-5, 1, 5], size: [3, 2, 3] },
];

function Robot({ setScanData, noiseLevel, enableFilter, autoDrive }) {
    const robotRef = useRef();
    const scannerRef = useRef();
    const { scene } = useThree();
    const raycaster = useRef(new THREE.Raycaster());

    // Movement state attached to refs to avoid re-renders
    const keys = useRef({ w: false, a: false, s: false, d: false });
    // Filter history: store last distances for moving average
    const historyRef = useRef(Array(NUM_RAYS).fill(0));
    const timeRef = useRef(0); // for auto drive

    useEffect(() => {
        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();
            if (['w', 'a', 's', 'd'].includes(key)) keys.current[key] = true;
        };
        const handleKeyUp = (e) => {
            const key = e.key.toLowerCase();
            if (['w', 'a', 's', 'd'].includes(key)) keys.current[key] = false;
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    useFrame((state, delta) => {
        if (!robotRef.current) return;

        // VISUAL SCANNER SPIN
        if (scannerRef.current) {
            scannerRef.current.rotation.y -= delta * 15; // fast spin
        }

        // Movement Logic
        const speed = 5 * delta;
        const turnSpeed = 2 * delta;

        if (autoDrive) {
            timeRef.current += delta;
            const t = timeRef.current;
            // Move forward constantly, but slowly curve based on sine
            robotRef.current.translateZ(-speed * 0.8);
            robotRef.current.rotation.y += Math.sin(t * 0.8) * turnSpeed * 0.8;

            // Simple collision avoidance: bounce off bounds
            const pos = robotRef.current.position;
            if (pos.x > 8 || pos.x < -8 || pos.z > 8 || pos.z < -8) {
                robotRef.current.rotation.y += turnSpeed * 5; // sharp turn
                robotRef.current.translateZ(-speed);
            }
        } else {
            if (keys.current.w) robotRef.current.translateZ(-speed);
            if (keys.current.s) robotRef.current.translateZ(speed);
            if (keys.current.a) robotRef.current.rotation.y += turnSpeed;
            if (keys.current.d) robotRef.current.rotation.y -= turnSpeed;
        }

        // LiDAR Simulation (Raycasting)
        const pos = new THREE.Vector3();
        robotRef.current.getWorldPosition(pos);

        const rot = new THREE.Euler();
        rot.copy(robotRef.current.rotation);
        const heading = rot.y;

        const currentScan = [];

        // Collect wall meshes
        const wallMeshes = scene.children.filter(c => c.name === 'wall');

        for (let i = 0; i < NUM_RAYS; i++) {
            const angle = (i / NUM_RAYS) * Math.PI * 2;
            const direction = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));

            raycaster.current.set(pos, direction);
            const intersects = raycaster.current.intersectObjects(wallMeshes);

            let distance = MAX_RANGE;
            if (intersects.length > 0) {
                distance = intersects[0].distance;
            }

            // Add Noise
            const noisyDistance = distance + (Math.random() - 0.5) * noiseLevel;

            // Apply Filter (Simple Exponential Moving Average)
            let finalDistance = noisyDistance;
            if (enableFilter) {
                const alpha = 0.2; // Filter strength
                historyRef.current[i] = (alpha * noisyDistance) + ((1 - alpha) * historyRef.current[i]);
                finalDistance = historyRef.current[i];
            } else {
                historyRef.current[i] = noisyDistance; // Keep updated even if disabled
            }

            currentScan.push({ angle, distance: finalDistance, actualDist: distance });
        }

        setScanData({ robotPos: { x: pos.x, z: pos.z, heading }, scan: currentScan });
    });

    return (
        <group ref={robotRef} position={[0, 0.5, 0]}>
            {/* Robot Chassis */}
            <Box args={[0.5, 0.8, 0.7]} position={[0, -0.1, 0]} castShadow>
                <meshStandardMaterial color="#38bdf8" />
            </Box>
            <Box args={[0.3, 0.2, 0.3]} position={[0, -0.4, -0.4]} castShadow>
                <meshStandardMaterial color="#0284c7" />
            </Box>

            {/* Spinning LiDAR Puck */}
            <group position={[0, 0.4, 0]}>
                <mesh>
                    <cylinderGeometry args={[0.15, 0.15, 0.2, 16]} />
                    <meshStandardMaterial color="#1e293b" />
                </mesh>
                {/* Visual sweeping laser beam */}
                <group ref={scannerRef}>
                    <mesh position={[0, 0, -2.5]}>
                        <boxGeometry args={[0.02, 0.02, 5]} />
                        <meshBasicMaterial color="#ef4444" transparent opacity={0.6} />
                    </mesh>
                </group>
            </group>
        </group>
    );
}

function Map2D({ scanData }) {
    const canvasRef = useRef(null);
    const pointCloud = useRef([]);

    useEffect(() => {
        if (!scanData || !canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        const { width, height } = canvasRef.current;

        // Clear canvas
        ctx.fillStyle = '#0a0f1c';
        ctx.fillRect(0, 0, width, height);

        const scale = width / 25;
        const cx = width / 2;
        const cy = height / 2;

        const mapX = (x) => cx + x * scale;
        const mapY = (z) => cy + z * scale;

        // Draw previous point cloud (Map)
        ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
        pointCloud.current.forEach(pt => {
            ctx.fillRect(pt.x, pt.y, 2, 2);
        });

        // Process current scan
        ctx.fillStyle = '#38bdf8';
        scanData.scan.forEach(pt => {
            if (pt.distance < MAX_RANGE) {
                const hitX = scanData.robotPos.x + Math.sin(pt.angle) * pt.distance;
                const hitZ = scanData.robotPos.z + Math.cos(pt.angle) * pt.distance;

                const px = mapX(hitX);
                const py = mapY(hitZ);

                ctx.beginPath();
                ctx.arc(px, py, 1.5, 0, Math.PI * 2);
                ctx.fill();

                // Accumulate map points
                if (Math.random() > 0.8) {
                    pointCloud.current.push({ x: px, y: py });
                    if (pointCloud.current.length > 5000) pointCloud.current.shift();
                }
            }
        });

        const rx = mapX(scanData.robotPos.x);
        const ry = mapY(scanData.robotPos.z);

        // Sensing radius
        ctx.beginPath();
        ctx.arc(rx, ry, Math.min(MAX_RANGE * scale, width), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.stroke();

        // Robot body
        ctx.beginPath();
        ctx.arc(rx, ry, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();

        // Robot heading
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.sin(scanData.robotPos.heading) * -10, ry + Math.cos(scanData.robotPos.heading) * -10);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.stroke();

    }, [scanData]);

    return (
        <canvas
            ref={canvasRef}
            width={600}
            height={600}
            style={{ width: '100%', height: '100%', display: 'block' }}
        />
    );
}

export default function DigitalTwin() {
    const [scanData, setScanData] = useState(null);
    const [noiseLevel, setNoiseLevel] = useState(0.8);
    const [enableFilter, setEnableFilter] = useState(false);
    const [autoDrive, setAutoDrive] = useState(false);

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', width: '100%', height: '100%' }}>
            {/* 2D Canvas Side */}
            <div style={{ position: 'relative', borderRight: '1px solid var(--glass-border)', background: '#0a0f1c' }}>
                <div style={{ position: 'absolute', top: 15, left: 15, zIndex: 10, background: 'var(--bg-card)', padding: '15px', borderRadius: '12px', border: '1px solid var(--glass-border)', color: 'white', backdropFilter: 'blur(12px)', maxWidth: '280px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem' }}>2D SLAM Output</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '15px' }}>Controls: W, A, S, D or Auto-Drive</p>

                    <div style={{ marginBottom: '15px' }}>
                        <button
                            className="button-primary"
                            style={{ width: '100%', fontSize: '0.9rem', padding: '0.5rem', background: autoDrive ? 'linear-gradient(135deg, #10b981, #059669)' : '' }}
                            onClick={() => setAutoDrive(!autoDrive)}
                        >
                            {autoDrive ? 'Disable Auto-Drive' : 'Enable Auto-Drive'}
                        </button>
                    </div>

                    <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '5px' }}>
                            <span>Sensor Noise</span>
                            <span>{noiseLevel.toFixed(1)}m</span>
                        </label>
                        <input
                            type="range"
                            min="0" max="2" step="0.1"
                            value={noiseLevel}
                            onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
                            style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
                        />
                    </div>
                    <div style={{ marginTop: '15px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer', color: enableFilter ? 'var(--accent-cyan)' : 'var(--text-main)' }}>
                            <input
                                type="checkbox"
                                checked={enableFilter}
                                onChange={(e) => setEnableFilter(e.target.checked)}
                                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-cyan)' }}
                            />
                            Enable Kalman Filter
                        </label>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', marginLeft: '26px' }}>Smoothes out raw messy data</p>
                    </div>
                </div>
                <Map2D scanData={scanData} />
            </div>

            {/* 3D Environment Side */}
            <div style={{ position: 'relative', background: '#05080e', width: '100%', height: '100%' }}>
                <div style={{ position: 'absolute', top: 15, right: 15, zIndex: 10, background: 'var(--bg-card)', padding: '8px 15px', borderRadius: '8px', border: '1px solid var(--glass-border)', fontSize: '0.9rem', fontWeight: 500, color: 'var(--accent-cyan)', backdropFilter: 'blur(12px)' }}>
                    3D Live Environment (Drag to Rotate)
                </div>
                <Canvas camera={{ position: [0, 15, 12], fov: 60 }} shadows>
                    <color attach="background" args={['#05080e']} />
                    <ambientLight intensity={0.4} />
                    <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow />

                    <Robot setScanData={setScanData} noiseLevel={noiseLevel} enableFilter={enableFilter} autoDrive={autoDrive} />

                    {walls.map((wall, i) => (
                        <Box key={i} name="wall" args={wall.size} position={wall.position} receiveShadow castShadow>
                            <meshStandardMaterial color="#1e293b" metalness={0.2} roughness={0.8} />
                        </Box>
                    ))}

                    <Plane args={[30, 30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                        <meshStandardMaterial color="#0f172a" />
                    </Plane>
                    <gridHelper args={[30, 30, '#06b6d4', '#1e293b']} position={[0, 0.01, 0]} />

                    <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
                </Canvas>
            </div>
        </div>
    );
}
