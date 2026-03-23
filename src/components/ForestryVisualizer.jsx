import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box } from '@react-three/drei';
import * as THREE from 'three';

// Generate simulated Forest Point Cloud Data
const generateForestData = () => {
    const points = [];
    const colors = [];

    const addPoint = (x, y, z, r, g, b) => {
        points.push(x, y, z);
        colors.push(r, g, b);
    };

    // Ground points (DEM) - Uneven terrain
    for (let i = 0; i < 30000; i++) {
        const x = (Math.random() - 0.5) * 40;
        const z = (Math.random() - 0.5) * 40;
        const y = Math.sin(x / 5) * Math.cos(z / 5) * 1.5;
        // Ground color (brownish/dark green)
        addPoint(x, y, z, 0.3 + Math.random() * 0.1, 0.3 + Math.random() * 0.1, 0.2);
    }

    // Trees
    const numTrees = 40;
    for (let t = 0; t < numTrees; t++) {
        const tx = (Math.random() - 0.5) * 35;
        const tz = (Math.random() - 0.5) * 35;
        const groundY = Math.sin(tx / 5) * Math.cos(tz / 5) * 1.5;
        const treeHeight = 4 + Math.random() * 6;

        // Trunk
        for (let i = 0; i < 300; i++) {
            const y = groundY + Math.random() * treeHeight;
            const x = tx + (Math.random() - 0.5) * 0.4;
            const z = tz + (Math.random() - 0.5) * 0.4;
            addPoint(x, y, z, 0.35, 0.2, 0.1); // Brown trunk
        }

        // Canopy
        const canopyRadius = 2 + Math.random() * 2.5;
        for (let i = 0; i < 2000; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = Math.cbrt(Math.random()) * canopyRadius;

            const x = tx + r * Math.sin(phi) * Math.cos(theta);
            const y = groundY + treeHeight + r * Math.cos(phi); // Fix spherical mapping
            const z = tz + r * Math.sin(phi) * Math.sin(theta);

            // Green canopy
            addPoint(x, y, z, 0.1 + Math.random() * 0.1, 0.5 + Math.random() * 0.3, 0.2 + Math.random() * 0.1);
        }
    }

    return { pos: new Float32Array(points), col: new Float32Array(colors) };
};

function PointCloud({ isBareEarth, setWaveformData }) {
    const ptsRef = useRef();

    const { pos, col } = useMemo(() => generateForestData(), []);

    // Custom Shader to filter points based on height (Bare Earth Magic Toggle)
    const uniforms = useMemo(() => ({
        bareEarth: { value: 0 },
        slicerPos: { value: new THREE.Vector3(0, 0, 0) },
        slicerRadius: { value: 2.0 }
    }), []);

    useEffect(() => {
        uniforms.bareEarth.value = isBareEarth ? 1 : 0;
    }, [isBareEarth, uniforms]);

    useFrame(({ mouse, camera, raycaster, scene }) => {
        // Raycast from mouse to find slicer position
        raycaster.setFromCamera(mouse, camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const target = new THREE.Vector3();
        raycaster.ray.intersectPlane(plane, target);

        if (target) {
            uniforms.slicerPos.value.copy(target);

            // Calculate Histogram (Waveform)
            // Since doing this on JS side for 50k points every frame is heavy,
            // we do it sparsely or just an approximation.
            // For performance, we sample the points array every N points.
            const bins = Array(40).fill(0); // 40 bins for vertical height from -2 to 15
            const stride = 3 * 10; // check every 10th point
            const radiusSq = 4.0;

            for (let i = 0; i < pos.length; i += stride) {
                const px = pos[i];
                const py = pos[i + 1];
                const pz = pos[i + 2];

                // Is it inside cylinder and are we showing it?
                if (isBareEarth && py > 2.0) continue; // rough ground threshold

                const dx = px - target.x;
                const dz = pz - target.z;

                if (dx * dx + dz * dz <= radiusSq) {
                    // Point is inside slicer.
                    const yNorm = (py + 2) / 17; // normalize -2 to 15 into 0.0-1.0
                    const binIdx = Math.floor(yNorm * 40);
                    if (binIdx >= 0 && binIdx < 40) {
                        bins[binIdx]++;
                    }
                }
            }
            setWaveformData(bins);
        }
    });

    const vertexShader = `
    uniform float bareEarth;
    uniform vec3 slicerPos;
    uniform float slicerRadius;
    attribute vec3 color;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vColor = color;
      vAlpha = 1.0;
      
      if (bareEarth > 0.5 && position.y > 1.5) {
        // filter out trees
        vAlpha = 0.05; // Make them very dim instead of fully gone to show "ghost" trees
      }

      // Highlight points inside slicer
      float dx = position.x - slicerPos.x;
      float dz = position.z - slicerPos.z;
      if (dx*dx + dz*dz < slicerRadius*slicerRadius) {
        vColor = mix(vColor, vec3(1.0, 0.2, 0.2), 0.7); // Red tint
      }

      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = (4.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

    const fragmentShader = `
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      if (vAlpha < 0.1) discard; // throw away ghost points
      gl_FragColor = vec4(vColor, vAlpha);
    }
  `;

    return (
        <points ref={ptsRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={pos.length / 3} array={pos} itemSize={3} />
                <bufferAttribute attach="attributes-color" count={col.length / 3} array={col} itemSize={3} />
            </bufferGeometry>
            <shaderMaterial
                uniforms={uniforms}
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                transparent
                vertexColors
            />
        </points>
    );
}

// Visual indicator of the cylinder slicer
function SlicerCylinder() {
    const ref = useRef();
    useFrame(({ mouse, camera, raycaster }) => {
        raycaster.setFromCamera(mouse, camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const target = new THREE.Vector3();
        raycaster.ray.intersectPlane(plane, target);
        if (target && ref.current) {
            ref.current.position.set(target.x, 6, target.z);
        }
    });

    return (
        <mesh ref={ref}>
            <cylinderGeometry args={[2, 2, 16, 16]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.1} wireframe />
        </mesh>
    );
}

// Renders the Waveform UI
function WaveformChart({ data }) {
    // data is an array of 40 bins (counts)
    const maxVal = Math.max(...data, 1);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'flex-end', padding: '10px 0' }}>
            {data.map((val, i) => {
                // Render from top down or bottom up? Array is 0 (bottom) to 39 (top).
                // Let's reverse for rendering top (highest y) to bottom.
                const revIdx = 39 - i;
                const v = data[revIdx];
                const isGround = revIdx < 10;
                const color = isGround ? 'var(--accent-purple)' : 'var(--accent-cyan)';
                return (
                    <div key={revIdx} style={{ display: 'flex', alignItems: 'center', height: '100%', minHeight: '4px' }}>
                        <div
                            style={{
                                height: '80%',
                                width: `${(v / maxVal) * 100}%`,
                                background: color,
                                transition: 'width 0.1s ease',
                                borderRadius: '0 4px 4px 0'
                            }}
                        />
                    </div>
                );
            })}
        </div>
    );
}

export default function ForestryVisualizer() {
    const [isBareEarth, setIsBareEarth] = useState(false);
    const [waveformData, setWaveformData] = useState(Array(40).fill(0));

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', width: '100%', height: '100%', background: '#05080e' }}>

            {/* 3D Canvas */}
            <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: 15, left: 15, zIndex: 10 }}>
                    <button
                        className="button-primary"
                        onClick={() => setIsBareEarth(!isBareEarth)}
                        style={{
                            background: isBareEarth ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                            display: 'flex', alignItems: 'center', gap: '8px'
                        }}
                    >
                        {isBareEarth ? 'Restore Canopy' : 'Magic Toggle: Bare Earth (DEM)'}
                    </button>
                    <p style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '10px', borderRadius: '8px', backdropFilter: 'blur(10px)', border: '1px solid var(--glass-border)', maxWidth: '280px' }}>
                        Hover your mouse over the forest to view the "Multi-Return" waveform on the right.
                    </p>
                </div>

                <Canvas camera={{ position: [20, 20, 20], fov: 50 }}>
                    <color attach="background" args={['#05080e']} />
                    <ambientLight intensity={0.5} />

                    <PointCloud isBareEarth={isBareEarth} setWaveformData={setWaveformData} />
                    <SlicerCylinder />

                    <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.1} />
                </Canvas>
            </div>

            {/* Waveform Output Side */}
            <div style={{ borderLeft: '1px solid var(--glass-border)', background: '#0a0f1c', padding: '15px' }}>
                <h4 style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '5px' }}>LiDAR Return Waveform</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
                    <span>Intensity</span>
                    <span>(Max: {Math.max(...waveformData, 1)})</span>
                </div>

                <div style={{ height: 'calc(100% - 80px)', borderLeft: '2px solid var(--glass-border)', position: 'relative' }}>
                    <WaveformChart data={waveformData} />

                    {/* Labels */}
                    <span style={{ position: 'absolute', top: '5%', left: '-80px', fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>First Return</span>
                    <span style={{ position: 'absolute', bottom: '15%', left: '-80px', fontSize: '0.75rem', color: 'var(--accent-purple)' }}>Last Return</span>
                </div>
            </div>
        </div>
    );
}
