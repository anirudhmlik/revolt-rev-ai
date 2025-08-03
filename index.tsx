/* tslint:disable */
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {GoogleGenAI, LiveServerMessage, Modality, Session} from '@google/genai';
import {LitElement, css, html} from 'lit';
import {customElement, state} from 'lit/decorators.js';
import {createBlob, decode, decodeAudioData} from './utils';
import './visual-3d';

@customElement('gdm-live-audio')
export class GdmLiveAudio extends LitElement {
  @state() isRecording = false;
  @state() status = 'Tap the mic to start';
  @state() error = '';

  private client: GoogleGenAI;
  private session: Session;
  private isSessionConnected = false;
  private connectionRetries = 0;
  private maxRetries = 3;
  private sessionStartTime = 0;
  private inputAudioContext = new (window.AudioContext ||
    (window as any).webkitAudioContext)({sampleRate: 16000});
  private outputAudioContext = new (window.AudioContext ||
    (window as any).webkitAudioContext)({sampleRate: 24000});
  @state() inputNode = this.inputAudioContext.createGain();
  @state() outputNode = this.outputAudioContext.createGain();
  private nextStartTime = 0;
  private mediaStream: MediaStream;
  private sourceNode: AudioBufferSourceNode;
  private scriptProcessorNode: ScriptProcessorNode;
  private sources = new Set<AudioBufferSourceNode>();

  static styles = css`
    :host {
      --revolt-red: #ef4444;
      --revolt-light-gray: #f3f4f6;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    #status {
      position: absolute;
      bottom: 25vh;
      left: 0;
      right: 0;
      z-index: 10;
      text-align: center;
      color: var(--revolt-light-gray);
      font-size: 1.2rem;
      text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
      transition: opacity 0.3s ease-in-out;
    }

    .controls {
      z-index: 10;
      position: absolute;
      bottom: 10vh;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: row-reverse;
      gap: 20px;
    }

    button {
      outline: none;
      border: none;
      color: white;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      width: 80px;
      height: 80px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.3s ease, transform 0.2s ease;
    }

    button:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    button:active {
      transform: scale(0.95);
    }

    #mainButton[recording] {
      background-color: var(--revolt-red);
      animation: pulse 1.5s infinite;
    }

    @keyframes pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
      }
      70% {
        box-shadow: 0 0 0 20px rgba(239, 68, 68, 0);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
      }
    }

    #resetButton {
      width: 50px;
      height: 50px;
      background: rgba(255, 255, 255, 0.05);
    }

    #resetButton:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: scale(1);
      background: rgba(255, 255, 255, 0.05);
    }
  `;

  constructor() {
    super();
    this.initClient();
  }

  private initAudio() {
    this.nextStartTime = this.outputAudioContext.currentTime;
  }

  private async initClient() {
    this.initAudio();

    const apiKey = process.env.API_KEY;
    if (!apiKey || apiKey === 'undefined') {
      this.updateError('API key not found. Please check your environment configuration.');
      return;
    }

    this.client = new GoogleGenAI({
      apiKey: apiKey,
    });

    this.outputNode.connect(this.outputAudioContext.destination);

    this.initSession();
  }

  private async initSession() {
    const model = 'gemini-2.0-flash-exp';
    const systemInstruction =
      "You are Rev, a friendly and knowledgeable AI assistant for Revolt Motors. Your purpose is to provide information about Revolt's electric motorcycles, including their features, specifications, pricing, and availability. You should only answer questions related to Revolt Motors. If a user asks a question about a different topic, politely steer the conversation back to Revolt Motors by saying something like, 'I can only provide information about Revolt Motors. How can I help you with our electric bikes today?'";

    this.updateStatus('Connecting...');
    
    try {
      // Close existing session if any
      if (this.session) {
        this.session.close();
      }
      
      this.session = await this.client.live.connect({
        model: model,
        callbacks: {
          onopen: () => {
            this.isSessionConnected = true;
            this.connectionRetries = 0;
            this.sessionStartTime = Date.now();
            this.updateStatus('Connected');
            setTimeout(() => {
              if (this.status === 'Connected') {
                this.updateStatus(
                  this.isRecording ? 'Listening...' : 'Tap the mic to start',
                );
              }
            }, 1500);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audio =
              message.serverContent?.modelTurn?.parts[0]?.inlineData;

            if (audio) {
              this.nextStartTime = Math.max(
                this.nextStartTime,
                this.outputAudioContext.currentTime,
              );

              const audioBuffer = await decodeAudioData(
                decode(audio.data),
                this.outputAudioContext,
                24000,
                1,
              );
              const source = this.outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(this.outputNode);
              source.addEventListener('ended', () => {
                this.sources.delete(source);
              });

              source.start(this.nextStartTime);
              this.nextStartTime = this.nextStartTime + audioBuffer.duration;
              this.sources.add(source);
            }

            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
              for (const source of this.sources.values()) {
                source.stop();
                this.sources.delete(source);
              }
              this.nextStartTime = 0;
            }
          },
          onerror: (e: ErrorEvent) => {
            this.isSessionConnected = false;
            this.updateError(`Connection error: ${e.message}`);
            this.attemptReconnect();
          },
          onclose: (e: CloseEvent) => {
            this.isSessionConnected = false;
            if (e.code !== 1000) { // Not a normal closure
              this.attemptReconnect();
            } else {
              this.updateStatus('Session closed. Please reset.');
            }
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {prebuiltVoiceConfig: {voiceName: 'Orus'}},
          },
          systemInstruction: systemInstruction,
        },
      });
    } catch (e) {
      console.error(e);
      this.updateError(`Failed to connect: ${e.message}`);
      this.attemptReconnect();
    }
  }

  private attemptReconnect() {
    if (this.connectionRetries < this.maxRetries) {
      this.connectionRetries++;
      this.updateStatus(`Reconnecting... (${this.connectionRetries}/${this.maxRetries})`);
      setTimeout(() => {
        this.initSession();
      }, 2000 * this.connectionRetries); // Exponential backoff
    } else {
      this.updateError('Connection failed. Please reset to try again.');
    }
  }

  private updateStatus(msg: string) {
    this.status = msg;
    this.error = '';
  }

  private updateError(msg: string) {
    this.error = msg;
  }

  private toggleRecording() {
    if (this.isRecording) {
      this.stopRecording();
    } else {
      this.startRecording();
    }
  }

  private async startRecording() {
    if (this.isRecording) {
      return;
    }

    if (!this.isSessionConnected) {
      this.updateError('Session not connected. Please wait or reset.');
      return;
    }

    this.inputAudioContext.resume();

    this.updateStatus('Requesting mic permission...');

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });

      this.sourceNode = this.inputAudioContext.createMediaStreamSource(
        this.mediaStream,
      );
      this.sourceNode.connect(this.inputNode);

      const bufferSize = 256;
      this.scriptProcessorNode = this.inputAudioContext.createScriptProcessor(
        bufferSize,
        1,
        1,
      );

      this.scriptProcessorNode.onaudioprocess = (audioProcessingEvent) => {
        if (!this.isRecording || !this.isSessionConnected) return;
        
        // Wait at least 2 seconds after connection before sending audio
        if (Date.now() - this.sessionStartTime < 2000) return;

        const inputBuffer = audioProcessingEvent.inputBuffer;
        const pcmData = inputBuffer.getChannelData(0);

        const blob = createBlob(pcmData);
        
        try {
          this.session.sendRealtimeInput({media: blob});
        } catch (error) {
          this.updateError('Connection lost. Please reset.');
          this.stopRecording();
        }
      };

      this.sourceNode.connect(this.scriptProcessorNode);
      this.scriptProcessorNode.connect(this.inputAudioContext.destination);

      this.isRecording = true;
      this.updateStatus('Listening...');
    } catch (err) {
      console.error('Error starting recording:', err);
      this.updateError(`Mic error: ${err.message}`);
      this.stopRecording();
    }
  }

  private stopRecording() {
    if (!this.isRecording && !this.mediaStream && !this.inputAudioContext)
      return;

    this.isRecording = false;

    if (this.scriptProcessorNode && this.sourceNode && this.inputAudioContext) {
      this.scriptProcessorNode.disconnect();
      this.sourceNode.disconnect();
    }

    this.scriptProcessorNode = null;
    this.sourceNode = null;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    this.updateStatus('Tap the mic to start');
  }

  private reset() {
    this.stopRecording();
    this.isSessionConnected = false;
    this.connectionRetries = 0;
    this.session?.close();
    this.initSession();
  }

  render() {
    return html`
      <div>
        <div class="controls">
          <button
            id="mainButton"
            @click=${this.toggleRecording}
            ?recording=${this.isRecording}
            aria-label=${
              this.isRecording ? 'Stop recording' : 'Start recording'
            }
          >
            ${
              this.isRecording
                ? html`
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="40px"
                      viewBox="0 -960 960 960"
                      width="40px"
                      fill="#ffffff"
                    >
                      <path
                        d="M320-320v-320h320v320H320Z"
                      />
                    </svg>
                  `
                : html`
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="40px"
                      viewBox="0 -960 960 960"
                      width="40px"
                      fill="#ffffff"
                    >
                      <path
                        d="M480-400q-50 0-85-35t-35-85v-240q0-50 35-85t85-35q50 0 85 35t35 85v240q0 50-35 85t-85 35Zm0-80q17 0 28.5-11.5T520-520v-240q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v240q0 17 11.5 28.5T480-480Zm-40 280v-123q-105-14-172.5-90.5T200-480h80q0 83 58.5 141.5T480-280q83 0 141.5-58.5T680-480h80q0 101-67.5 177.5T520-200v123h-80Z"
                      />
                    </svg>
                  `
            }
          </button>
           <button
            id="resetButton"
            @click=${this.reset}
            ?disabled=${this.isRecording}
            aria-label="Reset session"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#ffffff"
            >
              <path
                d="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z"
              />
            </svg>
          </button>
        </div>

        <div id="status">
          ${this.error ? `Error: ${this.error}` : this.status}
        </div>
        <gdm-live-audio-visuals-3d
          .inputNode=${this.inputNode}
          .outputNode=${this.outputNode}
        ></gdm-live-audio-visuals-3d>
      </div>
    `;
  }
}