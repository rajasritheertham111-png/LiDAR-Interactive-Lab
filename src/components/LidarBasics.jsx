import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Generate a dense room point cloud for density demonstration
const generateScene = () => {
    const points = [];
    const addPoint = (x, y, z) => points.push(x, y, z);

    // Floor
    for (let i = 0; i < 30000; i++) {
        addPoint((Math.random() - 0.5) * 10, 0, (Math.random() - 0.5) * 10);
    }
    // Walls
    for (let i = 0; i < 20000; i++) {
        // left/right
        if (Math.random() > 0.5) addPoint(-5, Math.random() * 5, (Math.random() - 0.5) * 10);
        else addPoint(5, Math.random() * 5, (Math.random() - 0.5) * 10);
    }
    for (let i = 0; i < 20000; i++) {
        // front/back
        if (Math.random() > 0.5) addPoint((Math.random() - 0.5) * 10, Math.random() * 5, -5);
        else addPoint((Math.random() - 0.5) * 10, Math.random() * 5, 5);
    }
    // Obstacle
    for (let i = 0; i < 10000; i++) {
        addPoint((Math.random() - 0.5) * 2, Math.random() * 2, (Math.random() - 0.5) * 2);
    }
    return new Float32Array(points);
};

function DensityCloud({ density }) {
    const allPoints = useMemo(() => generateScene(), []);

    // Slice points based on density percentage (1 to 100)
    // Max points = allPoints.length / 3
    const count = Math.floor((allPoints.length / 3) * (density / 100));
    const activePoints = allPoints.slice(0, count * 3);

    return (
        <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={activePoints} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.05} color="#06b6d4" transparent opacity={0.8} />
        </points>
    );
}

export default function LidarBasics() {
    const [density, setDensity] = useState(10); // Start low

    return (
        <section id="basics" style={{ marginBottom: '4rem' }}>

            {/* Time of Flight vs FMCW */}
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>The Physics: ToF vs. FMCW</h2>
            <div className="module-container split" style={{ marginBottom: '4rem' }}>
                <div className="glass-panel">
                    <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ background: 'var(--accent-cyan)', padding: '5px 10px', borderRadius: '4px', fontSize: '0.8rem', color: '#000' }}>Standard</span>
                        Time-of-Flight (ToF)
                    </h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                        Most 1D, 2D, and 3D units use ToF. The sensor emits a high-power, nanosecond-duration pulse. It starts a clock and stops it when the photon reflects back.
                    </p>
                    <ul style={{ color: 'var(--text-muted)', marginLeft: '1.5rem', marginBottom: '1rem' }}>
                        <li><strong>Strengths:</strong> Simple architecture, extremely long range (up to 200m+).</li>
                        <li><strong>Weaknesses:</strong> Sensitive to "noise" from sunlight or interference from other LiDAR sensors.</li>
                    </ul>
                </div>

                <div className="glass-panel" style={{ border: '1px solid var(--accent-purple)' }}>
                    <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ background: 'var(--accent-purple)', padding: '5px 10px', borderRadius: '4px', fontSize: '0.8rem', color: '#fff' }}>New Tech</span>
                        FMCW (Frequency Modulated)
                    </h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                        Instead of a pulse, the laser stays on, but its frequency is constantly changing (chirping). Returning light is compared to the emitted light.
                    </p>
                    <ul style={{ color: 'var(--text-muted)', marginLeft: '1.5rem', marginBottom: '1rem' }}>
                        <li><strong>The 4th Dimension:</strong> Measures distance AND instantaneous velocity via the Doppler Effect.</li>
                        <li><strong>Strengths:</strong> Immune to sunlight interference, precise to sub-millimeter levels.</li>
                    </ul>
                </div>
            </div>

            {/* Deep Dive Dimensions */}
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Deep Dive: LiDAR Dimensions</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>

                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                    <img src="/1d.png" alt="1D LiDAR Sensor" style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }} />
                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>1D LiDAR</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 600 }}>Distance Sensor</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Component:</strong> Single laser & PIN photodiode.</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Output:</strong> Scalar value (e.g., 1.24m).</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>Use Case:</strong> Drone altitude hold, TF-Mini S via UART/I2C.</p>
                </div>

                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                    <img src="/2d.png" alt="2D LiDAR Scanner" style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }} />
                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>2D LiDAR</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 600 }}>360° Slice / Area Scanner</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Component:</strong> 1D unit on a spinning brushless motor.</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Output:</strong> Polar coordinates (r, θ).</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>Use Case:</strong> SLAM/Gmapping for ROS robots. Key metrics are Scan/Sample Rates.</p>
                </div>

                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                    <img src="/3d.png" alt="3D LiDAR Array" style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }} />
                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>3D LiDAR</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 600 }}>Volumetric Point Cloud</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Component:</strong> Stacked lasers (16, 32, 64, 128 channels) spinning.</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Output:</strong> [X, Y, Z, Intensity].</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>Use Case:</strong> Autonomous vehicles. Requires high-speed UDP Ethernet.</p>
                </div>

                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                    <img src="/4d.png" alt="4D FMCW LiDAR" style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }} />
                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>4D LiDAR</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 600 }}>Velocity Mapping</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Component:</strong> Solid-state silicon photonics (FMCW).</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}><strong>Output:</strong> [X, Y, Z, Velocity].</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>Use Case:</strong> Next-gen AVs color-coding moving pedestrians vs static background.</p>
                </div>

            </div>

            {/* Interactive Hub */}
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Live Visualizer: Scanning Frequency</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                Higher scanning frequencies result in denser point clouds, providing better resolution at the cost of processing power.
            </p>

            <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 300px', gap: '2rem', padding: 0, overflow: 'hidden' }}>

                {/* 3D View */}
                <div style={{ height: '500px', background: '#05080e' }}>
                    <Canvas camera={{ position: [0, 8, 12] }}>
                        <ambientLight intensity={0.5} />
                        <DensityCloud density={density} />
                        <OrbitControls autoRotate autoRotateSpeed={2} />
                    </Canvas>
                </div>

                {/* Controls */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'var(--bg-card)' }}>
                    <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>Scan Configuration</h3>

                    <label style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '10px' }}>
                        <span>Target Frequency</span>
                        <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{(density * 3).toFixed(0)} kHz</span>
                    </label>
                    <input
                        type="range"
                        min="1" max="100"
                        value={density}
                        onChange={e => setDensity(Number(e.target.value))}
                        style={{ width: '100%', marginBottom: '2rem', accentColor: 'var(--accent-cyan)' }}
                    />

                    <div style={{ background: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Points Rendered:</p>
                        <p style={{ fontSize: '1.5rem', color: 'var(--text-main)', fontFamily: 'monospace' }}>
                            {Math.floor(80000 * (density / 100)).toLocaleString()} pts
                        </p>
                    </div>
                </div>

            </div>
        </section>
    );
}
