import { useState, useEffect } from 'react'
import io from 'socket.io-client'
import Dashboard from './components/Dashboard'

const BACKEND_URL = 'http://localhost:5000'

// Initialize socket connection
const socket = io(BACKEND_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: true
})

function App() {
    const [voltage, setVoltage] = useState(12)
    const [temp, setTemp] = useState(45)
    const [prompt, setPrompt] = useState('')
    const [simulationData, setSimulationData] = useState({})
    const [aiResponse, setAiResponse] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        socket.on('connect', () => {
            console.log('Connected to WebSocket server')
        })

        socket.on('connect_error', (err) => {
            console.log('WebSocket connection error:', err.message)
        })

        socket.on('simulation_result', (data) => {
            console.log('Received simulation result:', data)
            setSimulationData(data)
        })

        socket.on('ai_response', (data) => {
            console.log('Received AI response:', data)
            setAiResponse(data.explanation || '')
            if (data.parsed_params) {
                setVoltage(data.parsed_params.voltage)
                setTemp(data.parsed_params.temp)
            }
            setIsLoading(false)
        })

        return () => {
            socket.off('connect')
            socket.off('connect_error')
            socket.off('simulation_result')
            socket.off('ai_response')
        }
    }, [])

    const handleSimulate = () => {
        const v = parseFloat(voltage)
        const t = parseFloat(temp)
        console.log('Simulating:', { voltage: v, temp: t })
        setIsLoading(true)

        // Try WebSocket first, fallback to HTTP
        if (socket.connected) {
            socket.emit('simulate_data', { voltage: v, temp: t })
            // simulation_result listener will update state
            setTimeout(() => setIsLoading(false), 500)
        } else {
            fetch(`${BACKEND_URL}/simulate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ voltage: v, temp: t })
            })
                .then(res => res.json())
                .then(data => {
                    setSimulationData(data)
                    setIsLoading(false)
                })
                .catch(err => {
                    console.error('Simulate error:', err)
                    setIsLoading(false)
                })
        }
    }

    const handleAsk = () => {
        if (!prompt.trim()) return
        console.log('Asking:', prompt)
        setIsLoading(true)

        // Always use HTTP for ask — it's more reliable
        fetch(`${BACKEND_URL}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt.trim() })
        })
            .then(res => res.json())
            .then(data => {
                console.log('Ask response:', data)
                // Update simulation (3D model, status panel)
                if (data.simulation_result) {
                    setSimulationData(data.simulation_result)
                }
                // Update AI explanation
                if (data.ai_explanation) {
                    setAiResponse(data.ai_explanation)
                }
                // Sync parsed params to input fields
                if (data.parsed_params) {
                    setVoltage(data.parsed_params.voltage)
                    setTemp(data.parsed_params.temp)
                }
                setIsLoading(false)
            })
            .catch(err => {
                console.error('Ask error:', err)
                setAiResponse('Error connecting to backend. Is the server running?')
                setIsLoading(false)
            })
    }

    const handleReset = () => {
        setVoltage(12)
        setTemp(45)
        setPrompt('')
        setSimulationData({})
        setAiResponse('')
        setIsLoading(false)
    }

    return (
        <Dashboard
            voltage={voltage}
            temp={temp}
            setVoltage={setVoltage}
            setTemp={setTemp}
            handleSimulate={handleSimulate}
            simulationData={simulationData}
            prompt={prompt}
            setPrompt={setPrompt}
            handleAsk={handleAsk}
            handleReset={handleReset}
            aiResponse={aiResponse}
            isLoading={isLoading}
        />
    )
}

export default App
