# Revolt Rev-AI: Real-time Voice Assistant

A real-time conversational voice interface built with the Gemini Live API, replicating the functionality of the Revolt Motors chatbot. This application provides natural voice interactions with AI assistance specifically focused on Revolt Motors electric motorcycles.

## 🎯 Project Overview

This project implements a voice-enabled AI assistant that:
- Provides real-time voice conversations using Google's Gemini Live API
- Supports natural interruptions during AI responses
- Maintains low latency (1-2 seconds) between user input and AI response
- Features a clean, functional interface with 3D visualizations
- Focuses specifically on Revolt Motors information and support

## ✨ Features

### Core Functionality
- **Real-time Voice Chat**: Natural conversation flow with AI assistant
- **Interruption Support**: Users can interrupt the AI mid-response
- **Low Latency**: Quick response times for smooth conversations
- **Multi-language Support**: Handles various languages naturally
- **Connection Recovery**: Automatic reconnection with retry logic

### Technical Features
- **3D Audio Visualizations**: Real-time audio frequency visualization
- **WebSocket Management**: Stable connection handling with error recovery
- **Audio Processing**: High-quality audio input/output processing
- **Responsive Design**: Clean, modern interface that works across devices
- **HTTPS Support**: Secure connections for microphone access

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- A Google AI Studio API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd revolt-rev-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   API_KEY="your-google-ai-studio-api-key"
   ```
   
   Or update the existing `.env.local` file:
   ```env
   API_KEY="your-google-ai-studio-api-key"
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `https://localhost:5173/` (note: HTTPS is required for microphone access)

### Getting Your API Key

1. Visit [Google AI Studio](https://aistudio.google.com)
2. Create a free account or sign in
3. Generate an API key
4. Copy the key to your `.env` file

## 🎮 How to Use

1. **Wait for Connection**: The app will show "Connected" when ready
2. **Click the Microphone**: Press the red microphone button to start recording
3. **Speak Naturally**: Ask questions about Revolt Motors
4. **Interrupt if Needed**: You can interrupt the AI while it's speaking
5. **Reset if Needed**: Use the circular arrow button to reset the session

### Example Interactions
- "Tell me about Revolt Motors electric bikes"
- "What are the specifications of the RV400?"
- "How much does a Revolt motorcycle cost?"
- "Where can I buy a Revolt bike?"

## 🏗️ Architecture

### Technology Stack
- **Frontend**: Lit (Web Components), TypeScript, Three.js
- **Build Tool**: Vite
- **AI API**: Google Gemini Live API
- **Audio Processing**: Web Audio API
- **3D Graphics**: Three.js with WebGL shaders

### Project Structure
```
revolt-rev-ai/
├── index.html              # Main HTML file
├── index.tsx              # Main application component
├── index.css              # Global styles
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite configuration
├── tsconfig.json          # TypeScript configuration
├── utils.ts               # Audio utility functions
├── visual-3d.ts           # 3D visualization component
├── visual.ts              # 2D visualization component
├── analyser.ts            # Audio analysis utilities
├── sphere-shader.ts       # WebGL sphere shader
├── backdrop-shader.ts     # WebGL backdrop shader
└── public/                # Static assets
    └── piz_compressed.exr # HDR environment map
```

### Key Components

#### Main Application (`index.tsx`)
- Handles Gemini Live API connection
- Manages audio input/output
- Implements connection retry logic
- Provides user interface controls

#### Audio Processing (`utils.ts`)
- Audio format conversion (Float32 to PCM)
- Base64 encoding/decoding for API communication
- Audio buffer management

#### 3D Visualizations (`visual-3d.ts`)
- Real-time audio frequency visualization
- Three.js scene management
- WebGL shader effects
- HDR environment mapping

## 🔧 Configuration

### Environment Variables
- `API_KEY`: Your Google AI Studio API key (required)

### Model Configuration
The app is configured to use `gemini-2.0-flash-exp` for stability. You can change the model in `index.tsx`:

```typescript
const model = 'gemini-2.0-flash-exp'; // or 'gemini-2.5-flash-preview-native-audio-dialog'
```

### System Instructions
The AI is configured with specific instructions to focus on Revolt Motors:

> "You are Rev, a friendly and knowledgeable AI assistant for Revolt Motors. Your purpose is to provide information about Revolt's electric motorcycles, including their features, specifications, pricing, and availability. You should only answer questions related to Revolt Motors. If a user asks a question about a different topic, politely steer the conversation back to Revolt Motors..."

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Development Notes
- The app requires HTTPS for microphone access
- Vite automatically provides SSL certificates for development
- Audio processing uses deprecated ScriptProcessorNode (AudioWorkletNode recommended for production)
- Connection retry logic handles temporary API failures

## 🔍 Troubleshooting

### Common Issues

**"API key not found" error**
- Ensure your `.env` file contains the correct API key
- Restart the development server after changing environment variables

**"Session not connected" error**
- Wait for the "Connected" status before trying to record
- Use the reset button if connection fails
- Check your internet connection

**No audio response**
- Ensure your speakers/headphones are working
- Check browser audio permissions
- Try refreshing the page

**WebSocket connection errors**
- The app includes automatic retry logic
- Use the reset button to manually reconnect
- Check API key validity and rate limits

### Browser Compatibility
- Chrome/Chromium: Full support
- Firefox: Full support
- Safari: Full support
- Edge: Full support

## 📋 Assignment Requirements Checklist

- ✅ **Real-time voice interface** using Gemini Live API
- ✅ **Natural conversation flow** with low latency
- ✅ **Interruption support** - users can interrupt AI responses
- ✅ **Clean, functional UI** with 3D visualizations
- ✅ **System instructions** focused on Revolt Motors
- ✅ **Connection stability** with retry logic
- ✅ **HTTPS support** for secure microphone access
- ✅ **Error handling** and recovery mechanisms

## 🎥 Demo

The application demonstrates:
- Natural voice conversations with the AI
- Smooth interruption capabilities
- Low-latency responses (1-2 seconds)
- Stable connection management
- Focus on Revolt Motors information

## 📄 License

This project is licensed under the ISC License.

## 🤝 Contributing

This project was developed as part of an assignment to replicate the Revolt Motors voice assistant functionality using modern web technologies and AI APIs.

---

**Note**: This implementation uses client-side architecture for simplicity. For production use, consider implementing a server-to-server architecture as recommended in the Gemini Live API documentation.
