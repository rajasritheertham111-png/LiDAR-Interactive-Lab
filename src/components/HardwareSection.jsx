import React from 'react';

export default function HardwareSection() {
    return (
        <section id="hardware" style={{ margin: '4rem auto', maxWidth: '1400px', padding: '0 2rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Hardware Connectivity</h2>
            <div className="glass-panel module-container split">
                <div>
                    <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', fontSize: '1.75rem' }}>Web Serial API Integration</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '1.1rem', lineHeight: 1.8 }}>
                        Modern web applications can bridge the gap between software and physical hardware. Using the Web Serial API, this platform is designed to interface directly with physical LiDAR sensors like the <strong style={{ color: 'var(--text-main)' }}>TF-Mini S</strong>.
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.8 }}>
                        By opening a serial port connection from the browser, we can read raw UART/I2C data output from the sensor, process the scalar distance values or (r, θ) polar coordinates, and render them into our 3D dashboard in real-time.
                    </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center', alignItems: 'flex-start', padding: '2.5rem', background: 'var(--bg-darker)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Sensor Status</span>
                        <span style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>Waiting for Device</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', marginTop: '0.5rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Baud Rate</span>
                        <span style={{ color: 'var(--text-main)', fontFamily: 'monospace', fontSize: '1.1rem' }}>115200</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', paddingBottom: '0.5rem', marginTop: '0.5rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Data Format</span>
                        <span style={{ color: 'var(--text-main)', fontFamily: 'monospace', fontSize: '1.1rem' }}>[X,Y,Z,Intensity]</span>
                    </div>
                    <button className="button-primary" style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', fontSize: '1.1rem' }}>Connect Serial Sensor</button>
                </div>
            </div>
        </section>
    );
}
