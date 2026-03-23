import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Box, Cone, Sphere, Text, OrbitControls } from '@react-three/drei';

function ToFSimulation() {
    const laserRef = useRef();
    const [distance, setDistance] = useState(0);
    const [time, setTime] = useState(0);

    // Animation state
    // 0 = Emitting, 1 = Returning, 2 = Processed
    const stateRef = useRef(0);
    const targetDistance = 10;
    const speed = 15; // Animation speed

    useFrame((state, delta) => {
        if (!laserRef.current) return;

        // Animate Laser Pulse
        if (stateRef.current === 0) {
            // Moving to target
            laserRef.current.position.z -= speed * delta;

            if (laserRef.current.position.z <= -targetDistance) {
                stateRef.current = 1; // Start returning
                laserRef.current.position.z = -targetDistance;
            }
        } else if (stateRef.current === 1) {
            // Returning to sensor
            laserRef.current.position.z += speed * delta;

            if (laserRef.current.position.z >= 0) {
                stateRef.current = 2; // Arrived
                laserRef.current.position.z = 0;

                // Wait then restart
                setTimeout(() => {
                    if (stateRef.current === 2) stateRef.current = 0;
                }, 1000);
            }
        }

        // Update UI
        const currentZ = Math.abs(laserRef.current.position.z);
        if (stateRef.current === 0) {
            setTime(currentZ / speed);
            setDistance(0); // Calculating...
        } else if (stateRef.current === 1) {
            setTime(targetDistance / speed + (targetDistance - currentZ) / speed);
            setDistance(0);
        } else {
            // Show calculated result
            setDistance(targetDistance);
        }
    });

    return (
        <group position={[0, -1, 4]}>
            {/* Sensor Assembly (Inside the LiDAR) */}
            <group position={[0, 0, 0]}>
                {/* Housing */}
                <Box args={[3, 2, 2]} position={[0, 0, 1]}>
                    <meshStandardMaterial color="#1e293b" transparent opacity={0.6} />
                </Box>

                {/* Laser Diode (Emitter) */}
                <Box args={[0.4, 0.4, 0.8]} position={[-0.8, 0, 0.5]}>
                    <meshStandardMaterial color="#ef4444" />
                </Box>
                <Text position={[-0.8, 0.5, 0.5]} fontSize={0.3} color="white">Emitter</Text>

                {/* Photodetector (Receiver) */}
                <Box args={[0.5, 0.5, 0.2]} position={[0.8, 0, 0.2]}>
                    <meshStandardMaterial color="#3b82f6" />
                </Box>
                <Cone args={[0.4, 0.6, 16]} rotation={[-Math.PI / 2, 0, 0]} position={[0.8, 0, 0.6]}>
                    <meshStandardMaterial color="#60a5fa" transparent opacity={0.5} />
                </Cone>
                <Text position={[0.8, 0.8, 0.5]} fontSize={0.3} color="white">Receiver</Text>
            </group>

            {/* Target Object */}
            <Box args={[4, 4, 1]} position={[0, 0, -targetDistance]}>
                <meshStandardMaterial color="#64748b" />
            </Box>

            {/* The Laser Pulse (Photon packet) */}
            <Sphere ref={laserRef} args={[0.1, 16, 16]} position={[-0.8, 0, 0]}>
                <meshBasicMaterial color={stateRef.current === 0 ? "#ef4444" : "#10b981"} />
            </Sphere>

            {/* Laser path visualizer */}
            <mesh position={[-0.8, 0, -targetDistance / 2]}>
                <cylinderGeometry args={[0.02, 0.02, targetDistance, 8]} />
                <meshBasicMaterial color="#ef4444" transparent opacity={0.2} />
            </mesh>
            <mesh position={[0.8, 0, -targetDistance / 2]}>
                <cylinderGeometry args={[0.02, 0.02, targetDistance, 8]} />
                <meshBasicMaterial color="#10b981" transparent opacity={0.2} />
            </mesh>

            {/* Dynamic Data Overlay in 3D */}
            <Text position={[0, 3, -targetDistance / 2]} fontSize={0.6} color="#38bdf8" allowLineBreak={false}>
                {`Flight Time: ${(time * 100).toFixed(0)} ns`}
            </Text>
            {distance > 0 && (
                <Text position={[0, 2, -targetDistance / 2]} fontSize={0.8} color="#10b981">
                    {`Distance = ${distance.toFixed(2)} m`}
                </Text>
            )}
        </group>
    );
}

export default function LidarPhysics() {
    return (
        <section id="physics" style={{ marginBottom: '4rem', marginTop: '4rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>How LiDAR Works: The Physics</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.1rem' }}>
                Peek inside the housing of a typical sensor and see the Time-of-Flight principle in action.
            </p>

            <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 350px', gap: '2rem', padding: 0, overflow: 'hidden' }}>

                {/* 3D ToF Visualizer */}
                <div style={{ height: '500px', background: '#020617', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 15, left: 15, zIndex: 10, background: 'var(--glass-bg)', padding: '10px 15px', borderRadius: '8px', color: 'white', backdropFilter: 'blur(10px)', border: '1px solid var(--glass-border)' }}>
                        <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem' }}>Inside the Sensor</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>Red = Emitted Pulse | Green = Return Reflection</p>
                    </div>

                    <Canvas camera={{ position: [8, 5, 8], fov: 45 }}>
                        <ambientLight intensity={0.5} />
                        <directionalLight position={[10, 10, 10]} intensity={1.5} />
                        <ToFSimulation />
                        <OrbitControls target={[0, 0, -1]} enablePan={false} />
                    </Canvas>
                </div>

                {/* Text/Theory side */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', background: 'var(--bg-card)' }}>
                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '1rem', fontSize: '1.5rem' }}>1. Emitter (Laser Diode)</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                        A laser diode fires a rapid pulse of light (often infrared, 905nm or 1550nm). The exact moment it fires, a tiny high-precision stopwatch begins counting in nanoseconds.
                    </p>

                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '1rem', fontSize: '1.5rem' }}>2. The Target</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                        The light propagates through the air at the speed of light ($c \\approx 300,000$ km/s). It hits an object and scatters. A small fraction of those photons reflects back toward the sensor.
                    </p>

                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '1rem', fontSize: '1.5rem' }}>3. Receiver (Photodiode)</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                        The receiver lens focuses the returning photons onto an Avalanche Photodiode (APD), which stops the stopwatch.
                    </p>

                    <div style={{ background: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid var(--glass-border)', marginTop: 'auto' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-accent)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>The Math</p>
                        <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontFamily: 'monospace', fontWeight: 600 }}>
                            {"d = (c × t) / 2"}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>(Time t is divided by 2 because light travels there and back)</p>
                    </div>
                </div>

            </div>
        </section>
    );
}
