import React, { useState, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Plane, Line } from '@react-three/drei';
import * as THREE from 'three';

const LidarSensor = ({ tiltAngle }) => {
    return (
        <group rotation={[tiltAngle, 0, 0]} position={[0, 1.5, 0]}>
            {/* Sensor body */}
            <Box args={[0.5, 0.4, 0.5]} position={[0, 0, 0]}>
                <meshStandardMaterial color="#1e293b" />
            </Box>
            <Box args={[0.3, 0.2, 0.3]} position={[0, 0.3, 0]}>
                <meshStandardMaterial color="#06b6d4" />
            </Box>
            {/* Laser beam mock */}
            <Line
                points={[[0, 0.3, 0], [0, 0.3, 20]]}
                color="#06b6d4"
                lineWidth={2}
                transparent
                opacity={0.5}
            />
        </group>
    );
};

const ScannedEnvironment = ({ tiltAngle, imuEnabled }) => {
    // If IMU is enabled, the environment is corrected (multiplied by inverse of tilt)
    // If IMU is disabled, the sensor "thinks" the world is tilted because its local frame tilted.
    // Actually, standard view: Camera is the world. 
    // Real world: Sensor tilts -> local point cloud tilts relative to sensor.
    // We want to show the resulting mapped point cloud.
    // So, if IMU is OFF, the final mapped environment geometry is tilted by the sensor's tilt.
    // If IMU is ON, the final mapped environment geometry is straight.

    const envRotation = imuEnabled ? 0 : tiltAngle;

    return (
        <group rotation={[-envRotation, 0, 0]} position={[0, 0, 5]}>
            {/* A simple grid and some targets to represent the "Scanned" world */}
            <Plane args={[20, 20]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <meshBasicMaterial color="#0f172a" wireframe />
            </Plane>
            <Box args={[2, 4, 2]} position={[-3, 2, 0]}>
                <meshBasicMaterial color="#38bdf8" wireframe />
            </Box>
            <Box args={[1, 2, 1]} position={[4, 1, 5]}>
                <meshBasicMaterial color="#38bdf8" wireframe />
            </Box>
            <Box args={[6, 2, 1]} position={[0, 1, 8]}>
                <meshBasicMaterial color="#38bdf8" wireframe />
            </Box>
        </group>
    );
};

export default function SensorFusion() {
    const [tiltAngleDeg, setTiltAngleDeg] = useState(0);
    const [imuEnabled, setImuEnabled] = useState(true);

    const tiltRad = (tiltAngleDeg * Math.PI) / 180;

    return (
        <section id="sensor-fusion" style={{ marginBottom: '4rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Sensor Fusion Interactive</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                A LiDAR sensor creates a local point cloud. If the robot chassis tilts (e.g., hits a bump), the raw point cloud is tilted.
                By fusing data with an IMU (Gyroscope/Accelerometer), the system automatically mathematically corrects the point cloud back to level in the global frame.
            </p>

            <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 300px', gap: '2rem', padding: 0, overflow: 'hidden' }}>

                {/* 3D View */}
                <div style={{ height: '400px', background: '#05080e', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 15, left: 15, zIndex: 10, color: 'var(--text-main)', fontSize: '0.9rem', background: 'var(--bg-card)', padding: '5px 10px', borderRadius: '4px' }}>
                        Resulting Global Point Cloud Map
                    </div>
                    <Canvas camera={{ position: [10, 5, -5], fov: 50 }}>
                        <ambientLight intensity={0.5} />
                        <directionalLight position={[10, 10, 5]} intensity={1} />

                        <LidarSensor tiltAngle={tiltRad} />
                        <ScannedEnvironment tiltAngle={tiltRad} imuEnabled={imuEnabled} />

                        <OrbitControls target={[0, 1.5, 5]} />
                    </Canvas>
                </div>

                {/* Controls */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'var(--bg-card)' }}>
                    <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem' }}>IMU Controls</h3>

                    <label style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '10px' }}>
                        <span>Robot Pitch (Tilt)</span>
                        <span style={{ color: tiltAngleDeg !== 0 ? 'var(--accent-purple)' : 'var(--text-main)' }}>{tiltAngleDeg}°</span>
                    </label>
                    <input
                        type="range"
                        min="-15" max="15" step="1"
                        value={tiltAngleDeg}
                        onChange={e => setTiltAngleDeg(Number(e.target.value))}
                        style={{ width: '100%', marginBottom: '2rem', accentColor: 'var(--accent-purple)' }}
                    />

                    <div
                        onClick={() => setImuEnabled(!imuEnabled)}
                        style={{
                            padding: '1rem',
                            borderRadius: '8px',
                            border: `1px solid ${imuEnabled ? 'var(--accent-cyan)' : 'var(--glass-border)'}`,
                            background: imuEnabled ? 'rgba(6, 182, 212, 0.1)' : 'var(--bg-dark)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            transition: 'all 0.2s'
                        }}
                    >
                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: imuEnabled ? 'var(--accent-cyan)' : 'transparent', border: '2px solid var(--accent-cyan)' }} />
                        <div>
                            <p style={{ color: 'var(--text-main)', fontWeight: 600, margin: 0 }}>IMU Correction</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>{imuEnabled ? 'Active (Leveling Map)' : 'Disabled (Raw Data)'}</p>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}
