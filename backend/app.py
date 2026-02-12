import traceback
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from logic_engine import simulate, parse_prompt

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')


# ---------------------------------------------------------------------------
# REST Endpoints
# ---------------------------------------------------------------------------

@app.route('/simulate', methods=['POST'])
def rest_simulate():
    data = request.json
    voltage = float(data.get('voltage', 12))
    temp = float(data.get('temp', 45))
    result = simulate(voltage, temp)
    return jsonify(result)


@app.route('/ask', methods=['POST'])
def rest_ask():
    data = request.json
    prompt_text = data.get('prompt', '')
    response = parse_prompt(prompt_text)
    return jsonify(response)


# ---------------------------------------------------------------------------
# WebSocket Events
# ---------------------------------------------------------------------------

@socketio.on('connect')
def handle_connect():
    print('[WS] Client connected!')


@socketio.on('disconnect')
def handle_disconnect():
    print('[WS] Client disconnected.')


@socketio.on('simulate_data')
def handle_simulation_event(data):
    try:
        print(f'[WS] simulate_data: {data}')
        voltage = float(data.get('voltage', 12))
        temp = float(data.get('temp', 45))
        result = simulate(voltage, temp)
        emit('simulation_result', result)
    except Exception as e:
        print(f'[WS] ERROR: {e}')
        traceback.print_exc()
        emit('simulation_result', simulate(12, 45))


@socketio.on('ask_question')
def handle_ask_question(data):
    try:
        print(f'[WS] ask_question: {data}')
        prompt_text = data.get('prompt', '')
        response = parse_prompt(prompt_text)

        emit('simulation_result', response['simulation_result'])
        emit('ai_response', {
            'explanation': response['ai_explanation'],
            'parsed_params': response['parsed_params'],
        })
        print('[WS] ask_question response sent successfully')
    except Exception as e:
        print(f'[WS] ERROR in ask_question: {e}')
        traceback.print_exc()
        fallback = simulate(12, 45)
        emit('simulation_result', fallback)
        emit('ai_response', {
            'explanation': f'Error: {str(e)}',
            'parsed_params': {'voltage': 12, 'temp': 45},
        })


if __name__ == '__main__':
    print('=' * 50)
    print(' CPU Fan Digital Twin - Backend Starting')
    print('=' * 50)
    socketio.run(app, debug=True, host='0.0.0.0', port=5000, allow_unsafe_werkzeug=True)
