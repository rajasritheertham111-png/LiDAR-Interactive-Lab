import React from 'react';

export default function HardwareRoadmap() {
    return (
        <section id="roadmap" style={{ marginBottom: '4rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Hardware Evolution Roadmap</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>
                The journey from bulky mechanical scanners to microscopic silicon photonics.
            </p>

            <div style={{ position: 'relative', borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '2rem', marginLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>

                {/* Gen 1 */}
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-35px', top: '5px', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--bg-dark)', border: '3px solid var(--accent-purple)' }} />
                    <h3 style={{ color: 'var(--text-main)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>1. Mechanical Spinning LiDAR</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                        The early days of autonomous driving (e.g., Velodyne HDL-64E). Used physical motors to spin heavy arrays of lasers (Time-of-Flight) 360 degrees.
                    </p>
                    <p style={{ color: 'var(--accent-purple)', fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: 600 }}>Pros: 360° FoV | Cons: Heavy, expensive, prone to mechanical wear.</p>
                </div>

                {/* Gen 2 */}
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-35px', top: '5px', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--bg-dark)', border: '3px solid var(--accent-blue)' }} />
                    <h3 style={{ color: 'var(--text-main)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>2. Solid-State (MEMS / Flash)</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                        Removed bulky spinning motors. MEMS uses microscopic moving mirrors to steer a laser, while Flash LiDAR acts like a camera flash, illuminating the entire scene at once.
                    </p>
                    <p style={{ color: 'var(--accent-blue)', fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: 600 }}>Pros: Compact, reliable, cheaper | Cons: Narrower Field of View.</p>
                </div>

                {/* Gen 3 */}
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-35px', top: '5px', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--accent-cyan)', border: '3px solid var(--accent-cyan)', boxShadow: '0 0 10px var(--accent-cyan)' }} />
                    <h3 style={{ color: 'var(--text-main)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>3. 4D FMCW LiDAR (Silicon Photonics)</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                        The bleeding edge. Laser beams are generated and steered entirely on silicon chips with no moving parts. Measures distance and instantaneous velocity using the Doppler Effect.
                    </p>
                    <p style={{ color: 'var(--accent-cyan)', fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: 600 }}>Pros: Velocity mapping, sunlight immune, chip-scale | Cons: Cutting-edge, still maturing.</p>
                </div>

            </div>
        </section>
    );
}
