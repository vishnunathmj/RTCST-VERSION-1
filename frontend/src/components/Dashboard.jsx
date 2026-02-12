import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import FanModel from './FanModel'

export default function Dashboard({
    voltage, temp, setVoltage, setTemp,
    handleSimulate, simulationData,
    prompt, setPrompt, handleAsk, handleReset,
    aiResponse, isLoading
}) {
    const statusColor = simulationData.visual_color_hex || 'white'

    return (
        <div style={{ display: 'flex', width: '100%', height: '100%' }}>

            {/* ========== Side Panel ========== */}
            <div className="glass-panel" style={{
                width: '320px', padding: '1.5rem',
                display: 'flex', flexDirection: 'column', zIndex: 10,
                overflow: 'hidden'
            }}>
                {/* Header */}
                <h2 style={{
                    margin: '0 0 1.5rem 0',
                    background: 'linear-gradient(to right, #fff, #94a3b8)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    fontSize: '1.4rem'
                }}>
                    ⚡ DIGITAL TWIN
                </h2>

                {/* ---- Scrollable content ---- */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>

                    {/* Controls */}
                    <div className="control-group">
                        <label className="control-label">VOLTAGE (V)</label>
                        <input
                            className="control-input"
                            type="number"
                            value={voltage}
                            onChange={(e) => setVoltage(e.target.value)}
                        />
                    </div>

                    <div className="control-group">
                        <label className="control-label">TEMPERATURE (°C)</label>
                        <input
                            className="control-input"
                            type="number"
                            value={temp}
                            onChange={(e) => setTemp(e.target.value)}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            className="simulate-btn"
                            onClick={handleSimulate}
                            disabled={isLoading}
                            style={{ flex: 1, marginTop: 0 }}
                        >
                            {isLoading ? '...' : '▶ Simulate'}
                        </button>
                        <button
                            className="reset-btn"
                            onClick={handleReset}
                            style={{ marginTop: 0 }}
                        >
                            ↺
                        </button>
                    </div>

                    {/* Status Panel */}
                    <div className="status-panel">
                        <h3 className="control-label" style={{ color: '#fff', marginBottom: '0.75rem' }}>
                            SYSTEM STATUS
                        </h3>

                        <div className="status-item">
                            <span style={{ color: '#94a3b8' }}>Scenario</span>
                            <span className="status-value">{simulationData.scenario_name || 'Idle'}</span>
                        </div>
                        <div className="status-item">
                            <span style={{ color: '#94a3b8' }}>Condition</span>
                            <span className="status-value" style={{ color: statusColor }}>
                                {simulationData.expected_status || 'Waiting...'}
                            </span>
                        </div>
                        <div className="status-item">
                            <span style={{ color: '#94a3b8' }}>RPM</span>
                            <span className="status-value">{simulationData.rpm_output ?? 0}</span>
                        </div>
                        <div className="status-item">
                            <span style={{ color: '#94a3b8' }}>Voltage</span>
                            <span className="status-value">{simulationData.voltage ?? '—'}V</span>
                        </div>
                        <div className="status-item">
                            <span style={{ color: '#94a3b8' }}>Temp</span>
                            <span className="status-value">{simulationData.temp ?? '—'}°C</span>
                        </div>
                    </div>

                    {/* AI Response */}
                    {aiResponse && (
                        <div className="ai-response">
                            <h3 className="control-label" style={{ color: '#a78bfa', marginBottom: '0.5rem' }}>
                                🤖 AI ANALYSIS
                            </h3>
                            <p style={{
                                margin: 0, fontSize: '0.85rem', lineHeight: '1.5',
                                color: '#cbd5e1', whiteSpace: 'pre-wrap'
                            }}>
                                {aiResponse}
                            </p>
                        </div>
                    )}
                </div>

                {/* ---- Prompt Input (pinned to bottom) ---- */}
                <div className="prompt-group">
                    <label className="control-label" style={{ color: '#a78bfa' }}>
                        💬 ASK THE DIGITAL TWIN
                    </label>
                    <textarea
                        className="prompt-input"
                        placeholder="e.g. What if voltage spikes to 15V?"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                handleAsk()
                            }
                        }}
                        rows={2}
                    />
                    <button
                        className="ask-btn"
                        onClick={handleAsk}
                        disabled={isLoading || !prompt.trim()}
                    >
                        {isLoading ? 'Thinking...' : 'Ask AI →'}
                    </button>
                </div>
            </div>

            {/* ========== Main 3D View ========== */}
            <div style={{ flex: 1, position: 'relative' }}>
                <Canvas camera={{ position: [5, 5, 8], fov: 45 }} shadows>
                    <fog attach="fog" args={['#0f172a', 10, 25]} />
                    <ambientLight intensity={0.5} />
                    <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
                    <pointLight position={[-10, -10, -10]} intensity={0.5} />

                    <FanModel
                        rpm={simulationData.rpm_output || 0}
                        color={simulationData.visual_color_hex || '#3b82f6'}
                    />

                    <ContactShadows resolution={1024} scale={10} blur={4} opacity={0.5} far={10} color="#000000" />
                    <OrbitControls minPolarAngle={0} maxPolarAngle={Math.PI / 1.5} />
                    <Environment preset="city" />
                </Canvas>

                {/* Status indicator overlay */}
                <div style={{ position: 'absolute', top: '20px', right: '20px', pointerEvents: 'none' }}>
                    <div style={{
                        background: 'rgba(0,0,0,0.5)', padding: '10px 20px',
                        borderRadius: '20px', backdropFilter: 'blur(4px)',
                        color: statusColor, fontSize: '0.8rem',
                        borderLeft: `3px solid ${statusColor}`
                    }}>
                        {simulationData.expected_status || 'Ready'}
                    </div>
                </div>
            </div>
        </div>
    )
}
