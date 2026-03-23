import React from 'react';

export default function LidarApplications() {
    return (
        <div style={{ margin: '0 auto', maxWidth: '1400px', padding: '0 2rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Applications of LiDAR</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.1rem', maxWidth: '800px' }}>
                LiDAR's ability to generate high-resolution, precise 3D maps of environments in real-time has revolutionized multiple industries.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', paddingBottom: '4rem' }}>

                {/* AVs */}
                <div className="glass-panel" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ height: '220px', background: '#05080e', overflow: 'hidden' }}>
                        <img src="/app_auto.png" alt="Autonomous Vehicle LiDAR" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '2rem' }}>
                        <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.5rem' }}>Autonomous Vehicles</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                            Self-driving cars rely heavily on 360-degree and directional LiDAR sensors to create a high-definition map of the vehicle's surroundings. It provides critical depth data that cameras alone cannot, working flawlessly in complete darkness.
                        </p>
                    </div>
                </div>

                {/* Topography */}
                <div className="glass-panel" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ height: '220px', background: '#05080e', overflow: 'hidden' }}>
                        <img src="/app_drone.png" alt="Drone LiDAR Mapping" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '2rem' }}>
                        <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.5rem' }}>Topography & Drones</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                            Mounted on drones or aircraft, LiDAR is used to generate highly accurate Digital Elevation Models (DEMs). It maps coastlines, mountain ranges, and valleys, providing data essential for flood modeling and city planning.
                        </p>
                    </div>
                </div>

                {/* Agriculture & Forestry */}
                <div className="glass-panel" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ height: '220px', background: '#05080e', overflow: 'hidden' }}>
                        <img src="/app_forest.png" alt="Forestry LiDAR Data" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '2rem' }}>
                        <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.5rem' }}>Agriculture & Forestry</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                            Because LiDAR uses multi-return pulses, it can penetrate thick vegetation. A single laser pulse might return data for the top canopy, underlying branches, and the raw earth below, helping track forest health and carbon biomass.
                        </p>
                    </div>
                </div>

                {/* Space & Robotics */}
                <div className="glass-panel" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ height: '220px', background: '#05080e', overflow: 'hidden' }}>
                        <img src="/app_space.png" alt="Space LiDAR Landing" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '2rem' }}>
                        <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.5rem' }}>Space & Robotics</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                            LiDAR is used extensively in space exploration for spacecraft rendezvous, docking, and choosing flat landing sites on the Moon or Mars. On Earth, indoor robots use 2D LiDAR (SLAM) to navigate warehouses automatically.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}
