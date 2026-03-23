import React, { useState } from 'react';
import './App.css';
import DigitalTwin from './components/DigitalTwin';
import ForestryVisualizer from './components/ForestryVisualizer';
import VelocityDashboard from './components/VelocityDashboard';
import LidarBasics from './components/LidarBasics';
import SensorFusion from './components/SensorFusion';
import HardwareRoadmap from './components/HardwareRoadmap';
import LidarPhysics from './components/LidarPhysics';
import HardwareSection from './components/HardwareSection';
import ObjectDetection from './components/ObjectDetection';
import LidarApplications from './components/LidarApplications';

function Dashboard({ setView }) {
  const Card = ({ title, desc, viewId }) => (
    <div
      className="glass-panel"
      onClick={() => setView(viewId)}
      style={{ cursor: 'pointer', transition: 'transform 0.2s', border: '1px solid var(--glass-border)' }}
      onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(6, 182, 212, 0.4)'; }}
      onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.3)'; }}
    >
      <h3 className="gradient-text" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
    </div>
  );

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
      <section className="hero" style={{ textAlign: 'center', marginBottom: '4rem', marginTop: '2rem' }}>
        <h1 style={{ fontSize: '4.5rem', marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
          Illuminate the World with <span className="gradient-text">LiDAR</span>
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.8 }}>
          Light Detection and Ranging is an active remote sensing technology using pulsed lasers for extreme precision. Select an interactive module below to enter the lab.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
        <Card title="1. Internal Physics" desc="See inside the sensor mechanics and watch a visual photon packet travel." viewId="physics" />
        <Card title="2. Basics & Dimensions" desc="Deep dive into 1D, 2D, 3D, and 4D sensors with live frequency density sweeping." viewId="basics" />
        <Card title="3. Digital Twin" desc="Drive a robot and test local 2D SLAM LiDAR raycasting arrays." viewId="digital-twin" />
        <Card title="4. Forestry Visualizer" desc="Top-down 3D canopy analysis with Waveform profiling and Bare Earth filtering." viewId="forestry" />
        <Card title="5. 4D Velocity Dashboard" desc="Experience Doppler-shift FMCW mapping on a live dynamic street scene." viewId="velocity" />
        <Card title="6. Sensor Fusion" desc="Test IMU gyro tilt-correction mathematical algorithms on a raw point cloud." viewId="sensor-fusion" />
        <Card title="7. Hardware Roadmap" desc="Industry timeline evolution from mechanical spinners to Silicon Photonics." viewId="roadmap" />
        <Card title="8. Autonomous Perception" desc="Run AI clustering to detect physical objects like cars and pedestrians." viewId="perception" />
        <Card title="9. Applications of LiDAR" desc="Explore how self-driving cars, drones, and spacecraft use LiDAR." viewId="applications" />
        <Card title="10. Hardware Protocol" desc="Web Serial architecture for connecting physically isolated sensor modules." viewId="hardware" />
      </div>
    </div>
  );
}

function App() {
  const [activeView, setActiveView] = useState('home');

  const renderView = () => {
    switch (activeView) {
      case 'physics': return <LidarPhysics />;
      case 'basics': return <LidarBasics />;
      case 'digital-twin':
        return (
          <div style={{ margin: '0 auto', maxWidth: '1400px', padding: '0 2rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>The "Digital Twin" Indoor Explorer</h2>
            <div className="glass-panel" style={{ height: 'calc(100vh - 250px)', padding: 0, overflow: 'hidden' }}>
              <DigitalTwin />
            </div>
          </div>
        );
      case 'forestry':
        return (
          <div style={{ margin: '0 auto', maxWidth: '1400px', padding: '0 2rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>"Multi-Return" Forestry Visualizer</h2>
            <div className="glass-panel" style={{ height: 'calc(100vh - 250px)', padding: 0, overflow: 'hidden' }}>
              <ForestryVisualizer />
            </div>
          </div>
        );
      case 'velocity':
        return (
          <div style={{ margin: '0 auto', maxWidth: '1400px', padding: '0 2rem' }}>
            <h2 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>4D FMCW Velocity Dashboard</h2>
            <div className="glass-panel" style={{ height: 'calc(100vh - 250px)', padding: 0, overflow: 'hidden' }}>
              <VelocityDashboard />
            </div>
          </div>
        );
      case 'sensor-fusion': return <SensorFusion />;
      case 'perception': return <ObjectDetection />;
      case 'applications': return <LidarApplications />;
      case 'roadmap': return <HardwareRoadmap />;
      case 'hardware': return <HardwareSection />;
      default: return <Dashboard setView={setActiveView} />;
    }
  };

  return (
    <div className="app-main" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="glass-panel" style={{ padding: '1rem 2rem', margin: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="gradient-text" style={{ fontSize: '1.5rem', margin: 0, cursor: 'pointer' }} onClick={() => setActiveView('home')}>
          LiDAR Interactive Lab
        </h2>
        {activeView !== 'home' ? (
          <button className="button-primary" onClick={() => setActiveView('home')}>
            &larr; Back to Dashboard
          </button>
        ) : (
          <div style={{ color: 'var(--text-muted)' }}>Interactive Dashboard</div>
        )}
      </nav>

      <main style={{ flex: 1, paddingBottom: '2rem' }}>
        {renderView()}
      </main>

      {/* Global Footer */}
      <footer style={{ textAlign: 'center', padding: '1.5rem', marginTop: 'auto', background: 'rgba(5, 8, 14, 0.8)', borderTop: '1px solid var(--glass-border)', backdropFilter: 'blur(10px)' }}>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '1.1rem', letterSpacing: '0.05em' }}>
          Developed by <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Rajasri Theertham</span>
        </p>
      </footer>
    </div>
  );
}

export default App;
