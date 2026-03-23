import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

const generateCityData = () => {
    const orgPos = [];
    const velocity = [];

    const addPoint = (x, y, z, vx = 0, vy = 0, vz = 0) => {
        orgPos.push(x, y, z);
        velocity.push(vx, vy, vz);
    };

    // 1. Static Ground
    for (let i = 0; i < 20000; i++) {
        const x = (Math.random() - 0.5) * 60;
        const z = (Math.random() - 0.5) * 100;
        addPoint(x, 0, z);
    }

    // 2. Static Buildings
    for (let b = 0; b < 20; b++) {
        const isLeft = Math.random() > 0.5;
        const bx = isLeft ? -15 - Math.random() * 10 : 15 + Math.random() * 10;
        const bz = (Math.random() - 0.5) * 100;
        const bWidth = 5 + Math.random() * 5;
        const bHeight = 10 + Math.random() * 20;
        const bDepth = 5 + Math.random() * 5;

        // Building points
        for (let i = 0; i < 800; i++) {
            const px = bx + (Math.random() - 0.5) * bWidth;
            const py = Math.random() * bHeight;
            const pz = bz + (Math.random() - 0.5) * bDepth;
            // Only add points mostly on surface for performance/looks
            if (Math.random() > 0.2) {
                if (px > bx - bWidth / 2 + 0.5 && px < bx + bWidth / 2 - 0.5 &&
                    pz > bz - bDepth / 2 + 0.5 && pz < bz + bDepth / 2 - 0.5 &&
                    py < bHeight - 0.5 && py > 0.5) continue; // skip inside
            }
            addPoint(px, py, pz);
        }
    }

    // 3. Moving Cars
    const addCar = (cx, cz, speedZ) => {
        // Car bounding box: ~2m wide, 1.5m high, 4.5m long
        for (let i = 0; i < 400; i++) {
            const px = cx + (Math.random() - 0.5) * 2;
            const py = 0.2 + Math.random() * 1.3;
            const pz = cz + (Math.random() - 0.5) * 4.5;
            addPoint(px, py, pz, 0, 0, speedZ);
        }
    };

    // Lane 1: Approaching (from positive Z towards negative Z)
    for (let i = 0; i < 6; i++) {
        addCar(-3, -40 + i * 20, 12); // Actually heading in +Z is Away from sensor if Sensor is 0,0,0 looking -Z. 
        // Sensor is typically looking in -Z. Let's make lane 1 approach from -Z to 0. So speed is +Z.
    }

    // Lane 2: Receding (from origin towards negative Z)
    for (let i = 0; i < 6; i++) {
        addCar(3, -40 + i * 20, -15); // Receding from origin
    }

    // Pedestrians crossing
    for (let i = 0; i < 30; i++) {
        const px = (Math.random() - 0.5) * 20;
        const pz = -10 - Math.random() * 30;
        const vx = (Math.random() - 0.5) * 4; // crossing street
        addPoint(px, 1, pz, vx, 0, 0);
    }

    return { orgPos: new Float32Array(orgPos), velocity: new Float32Array(velocity) };
};

function VelocityCloud() {
    const { orgPos, velocity } = useMemo(() => generateCityData(), []);
    const materialRef = useRef();

    useFrame((state) => {
        if (materialRef.current) {
            materialRef.current.uniforms.time.value = state.clock.elapsedTime;
        }
    });

    const vertexShader = `
    uniform float time;
    attribute vec3 velocity;
    attribute vec3 orgPos;
    varying vec3 vColor;

    void main() {
      vec3 pos = orgPos;
      
      // Animate moving points
      if (length(velocity) > 0.1) {
        pos.z = orgPos.z + velocity.z * time;
        pos.x = orgPos.x + velocity.x * time;
        
        // Wrap Z around from -50 to 50
        float wrapZ = 100.0;
        pos.z = mod((pos.z + 50.0), wrapZ) - 50.0;
        
        // Wrap X around -15 to 15 (for pedestrians)
        float wrapX = 30.0;
        pos.x = mod((pos.x + 15.0), wrapX) - 15.0;
      }
      
      // Calculate Radial Velocity (Doppler)
      vec3 dir = normalize(pos); // Vector from origin to object
      // Project velocity onto dir
      float vRad = dot(dir, velocity);
      
      // Colors
      vec3 blue = vec3(0.1, 0.4, 1.0); // Stationary (0 V_rad)
      vec3 red = vec3(1.0, 0.2, 0.2); // Approaching (Negative V_rad)
      vec3 green = vec3(0.2, 1.0, 0.2); // Moving away (Positive V_rad)
      
      if (length(velocity) < 0.1) {
         // Static object - style nicely based on height
         vColor = mix(vec3(0.02, 0.1, 0.2), blue, clamp(pos.y / 15.0, 0.0, 1.0) + 0.2);
      } else {
         // Dynamic object
         if (abs(vRad) < 1.0) {
            vColor = vec3(0.7, 0.0, 0.9); // Cross traffic (Purple/Yellow)
         } else if (vRad < 0.0) {
            vColor = mix(red, vec3(1.0, 0.6, 0.6), min(abs(vRad)/20.0, 1.0)); // Approaching
         } else {
            vColor = mix(green, vec3(0.6, 1.0, 0.6), min(vRad/20.0, 1.0)); // Receding
         }
         
         // Highlight moving objects slightly
         vColor *= 1.2;
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = (15.0 / -mvPosition.z);
      gl_PointSize = clamp(gl_PointSize, 1.0, 6.0); // Cap size
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

    const fragmentShader = `
    varying vec3 vColor;
    void main() {
      // Create soft circle
      vec2 coord = gl_PointCoord - vec2(0.5);
      if (length(coord) > 0.5) discard;
      
      gl_FragColor = vec4(vColor, 0.9);
    }
  `;

    return (
        <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-orgPos" count={orgPos.length / 3} array={orgPos} itemSize={3} />
                <bufferAttribute attach="attributes-position" count={orgPos.length / 3} array={orgPos} itemSize={3} />
                <bufferAttribute attach="attributes-velocity" count={velocity.length / 3} array={velocity} itemSize={3} />
            </bufferGeometry>
            <shaderMaterial
                ref={materialRef}
                uniforms={{ time: { value: 0 } }}
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                transparent
                depthWrite={false}
            />
        </points>
    );
}

export default function VelocityDashboard() {
    return (
        <div style={{ position: 'relative', width: '100%', height: '100%', background: '#020617' }}>

            <div style={{ position: 'absolute', top: 15, left: 15, zIndex: 10, background: 'var(--bg-card)', padding: '15px', borderRadius: '12px', border: '1px solid var(--glass-border)', color: 'white', backdropFilter: 'blur(12px)', maxWidth: '250px' }}>
                <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '10px' }}>FMCW Radar/4D LiDAR</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
                    Real-time measurement of distance AND velocity. Color maps to Radial Velocity (Doppler shift).
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'rgb(255, 51, 51)' }} />
                        <span>Red: Approaching</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'rgb(51, 255, 51)' }} />
                        <span>Green: Receding</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'rgb(25, 102, 255)' }} />
                        <span>Blue: Stationary</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'rgb(178, 0, 230)' }} />
                        <span>Purple: Cross-traffic</span>
                    </div>
                </div>
            </div>

            <Canvas camera={{ position: [0, 10, 30], fov: 60 }}>
                <VelocityCloud />
                <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 + 0.1} />
            </Canvas>
        </div>
    );
}
