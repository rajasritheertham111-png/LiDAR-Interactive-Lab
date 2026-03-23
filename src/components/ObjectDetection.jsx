import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Line } from '@react-three/drei';
import * as THREE from 'three';

// Generate raw unclassified point cloud data
const generateRawCloud = () => {
    const points = [];
    const clusterIds = []; // 0=ground, 1=car, 2=pedestrian, 3=pole

    const addPoint = (x, y, z, id) => {
        points.push(x, y, z);
        clusterIds.push(id);
    };

    // Ground (ID 0)
    for (let i = 0; i < 15000; i++) {
        addPoint((Math.random() - 0.5) * 30, 0, (Math.random() - 0.5) * 30, 0);
    }

    // Object 1: Car (ID 1)
    const carX = -4, carZ = 5;
    for (let i = 0; i < 2000; i++) {
        const px = carX + (Math.random() - 0.5) * 2; // Width 2
        const py = 0.2 + Math.random() * 1.3;        // Height 1.3
        const pz = carZ + (Math.random() - 0.5) * 4.5; // Length 4.5
        // Add hollow shape approximation roughly
        if (Math.random() > 0.5) {
            if (Math.abs(px - carX) < 0.8 && Math.abs(pz - carZ) < 2.0 && py > 0.4 && py < 1.0) continue;
        }
        addPoint(px, py, pz, 1);
    }

    // Object 2: Pedestrian (ID 2)
    const pedX = 3, pedZ = 2;
    for (let i = 0; i < 400; i++) {
        const px = pedX + (Math.random() - 0.5) * 0.6;
        const py = 0.1 + Math.random() * 1.7;
        const pz = pedZ + (Math.random() - 0.5) * 0.4;
        addPoint(px, py, pz, 2);
    }

    // Object 3: Light Pole (ID 3)
    const poleX = 6, poleZ = -6;
    for (let i = 0; i < 300; i++) {
        const px = poleX + (Math.random() - 0.5) * 0.2;
        const py = 0.1 + Math.random() * 4;
        const pz = poleZ + (Math.random() - 0.5) * 0.2;
        addPoint(px, py, pz, 3);
    }

    return {
        pos: new Float32Array(points),
        ids: new Float32Array(clusterIds)
    };
};

function PerceptionCloud({ isActive }) {
    const { pos, ids } = useMemo(() => generateRawCloud(), []);

    const uniforms = useMemo(() => ({
        active: { value: 0 }
    }), []);

    React.useEffect(() => {
        uniforms.active.value = isActive ? 1 : 0;
    }, [isActive, uniforms]);

    const vertexShader = `
    uniform float active;
    attribute float clusterId;
    varying vec3 vColor;

    void main() {
      // Default raw color (unclassified)
      vec3 rawColor = mix(vec3(0.2, 0.4, 0.6), vec3(0.5, 0.8, 1.0), position.y / 2.0);
      
      // Clustered Colors
      vec3 groundColor = vec3(0.1, 0.1, 0.2); // Dim ground
      vec3 carColor = vec3(1.0, 0.2, 0.2);     // Red
      vec3 pedColor = vec3(0.2, 1.0, 0.2);     // Green
      vec3 poleColor = vec3(1.0, 0.8, 0.2);    // Yellow
      
      vec3 classifiedColor = rawColor;
      if (clusterId < 0.5) classifiedColor = groundColor;
      else if (clusterId < 1.5) classifiedColor = carColor;
      else if (clusterId < 2.5) classifiedColor = pedColor;
      else classifiedColor = poleColor;

      // Interpolate based on toggle
      vColor = mix(rawColor, classifiedColor, active);

      // Increase size of detected objects slightly when active
      float sizeOffset = (active > 0.5 && clusterId > 0.5) ? 2.0 : 0.0;

      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = (10.0 + sizeOffset) / -mvPosition.z;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

    return (
        <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={pos.length / 3} array={pos} itemSize={3} />
                <bufferAttribute attach="attributes-clusterId" count={ids.length} array={ids} itemSize={1} />
            </bufferGeometry>
            <shaderMaterial
                uniforms={uniforms}
                vertexShader={vertexShader}
                fragmentShader="varying vec3 vColor; void main() { gl_FragColor = vec4(vColor, 0.9); }"
                transparent
            />
        </points>
    );
}

// Draw 3D wireframe bounding boxes over the clusters
function BoundingBoxes({ isActive }) {
    if (!isActive) return null;

    return (
        <group>
            {/* Car Box */}
            <Box args={[2.2, 1.5, 4.7]} position={[-4, 0.85, 5]}>
                <meshBasicMaterial color="#ef4444" wireframe transparent opacity={0.6} />
            </Box>
            <Line points={[[-4, 1.8, 5], [-4, 2.5, 5]]} color="#ef4444" />
            <Box args={[1.5, 0.4, 0.1]} position={[-4, 2.7, 5]}>
                <meshBasicMaterial color="#0f172a" />
            </Box>
            <mesh position={[-4, 2.7, 5.06]}>
                <planeGeometry args={[1.3, 0.3]} />
                <meshBasicMaterial color="#ef4444" />
            </mesh>

            {/* Ped Box */}
            <Box args={[0.8, 2.0, 0.6]} position={[3, 0.95, 2]}>
                <meshBasicMaterial color="#22c55e" wireframe transparent opacity={0.6} />
            </Box>
            <Line points={[[3, 2.05, 2], [3, 2.5, 2]]} color="#22c55e" />
            <Box args={[1.2, 0.4, 0.1]} position={[3, 2.7, 2]}>
                <meshBasicMaterial color="#0f172a" />
            </Box>
            <mesh position={[3, 2.7, 2.06]}>
                <planeGeometry args={[1.0, 0.3]} />
                <meshBasicMaterial color="#22c55e" />
            </mesh>

            {/* Pole Box */}
            <Box args={[0.5, 4.2, 0.5]} position={[6, 2.1, -6]}>
                <meshBasicMaterial color="#eab308" wireframe transparent opacity={0.6} />
            </Box>
        </group>
    );
}

export default function ObjectDetection() {
    const [active, setActive] = useState(false);

    return (
        <div style={{ margin: '0 auto', maxWidth: '1400px', padding: '0 2rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Autonomous Perception: AI Clustering</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.1rem' }}>
                LiDAR hardware only outputs raw millions of $(X, Y, Z)$ points. Self-driving cars use <strong>Perception Algorithms</strong> (like DBSCAN, PointPillars, or VoxelNet) to group points into meaningful objects (cars, pedestrians, infrastructure).
            </p>

            <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 300px', gap: '2rem', padding: 0, overflow: 'hidden', height: 'calc(100vh - 250px)' }}>

                {/* 3D View */}
                <div style={{ position: 'relative', background: '#05080e', width: '100%', height: '100%' }}>
                    <div style={{ position: 'absolute', top: 15, left: 15, zIndex: 10, background: 'var(--glass-bg)', padding: '5px 10px', borderRadius: '4px', color: 'white' }}>
                        {active ? 'AI Object Detection: ONLINE' : 'Raw Sensor Data: UNCLASSIFIED'}
                    </div>
                    <Canvas camera={{ position: [0, 8, -15], fov: 50 }}>
                        <ambientLight intensity={0.5} />
                        <PerceptionCloud isActive={active} />
                        <BoundingBoxes isActive={active} />
                        <OrbitControls makeDefault target={[0, 0, 0]} />
                    </Canvas>
                </div>

                {/* Controls Side */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'var(--bg-card)' }}>
                    <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', fontSize: '1.5rem' }}>Perception Stack</h3>

                    <button
                        className="button-primary"
                        onClick={() => setActive(!active)}
                        style={{
                            marginBottom: '2.5rem',
                            padding: '1.2rem',
                            background: active ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                        }}
                    >
                        {active ? 'Disable AI Model' : 'Run Clustering AI'}
                    </button>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', opacity: active ? 1 : 0.3, transition: 'opacity 0.3s' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#ef4444' }} />
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Vehicle Detected</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#22c55e' }} />
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Pedestrian Detected</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#eab308' }} />
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Static Infrastructure</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#1e293b' }} />
                            <span style={{ color: 'var(--text-muted)' }}>Background / Ground</span>
                        </div>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                        Without these AI models, a vehicle cannot differentiate between a blowing plastic bag and a concrete wall. Bounding boxes allow the trajectory planner to predict object movement.
                    </p>
                </div>

            </div>
        </div>
    );
}
