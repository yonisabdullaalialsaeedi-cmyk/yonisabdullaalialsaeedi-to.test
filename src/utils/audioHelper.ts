/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Simple synthesizer to produce a calm, spiritual Islamic tone for simulated playbacks
// if no real audio is captured. This ensures the player always has interactive sound.
export function playIslamicTone(durationSec: number = 5): () => void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return () => {};
    
    const ctx = new AudioContextClass();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'triangle';
    // Islamic spiritual scale note (E4 - 329.63Hz)
    osc1.frequency.setValueAtTime(329.63, ctx.currentTime);
    
    osc2.type = 'sine';
    // Harmonics (A4 - 440Hz)
    osc2.frequency.setValueAtTime(440.00, ctx.currentTime);

    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    // Smooth fade in
    gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.5);
    // Gentle vibrato
    const vibrato = ctx.createOscillator();
    const vibratoGain = ctx.createGain();
    vibrato.frequency.value = 3.5; // 3.5Hz
    vibratoGain.gain.value = 5;
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc1.frequency);
    vibrato.start();

    // Smooth fade out
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime + durationSec - 1);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + durationSec);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();
    
    // Stop oscillators
    osc1.stop(ctx.currentTime + durationSec);
    osc2.stop(ctx.currentTime + durationSec);

    return () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        gainNode.disconnect();
        ctx.close();
      } catch (err) {
        // Safe catch
      }
    };
  } catch (e) {
    console.error("Audio Synthesis error", e);
    return () => {};
  }
}

// Helper to record real audio from microphone or simulate beautifully
export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;

  async start(): Promise<boolean> {
    try {
      this.audioChunks = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.stream = stream;
      this.mediaRecorder = new MediaRecorder(stream);
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
      return true;
    } catch (error) {
      console.warn("Microphone access denied or not supported, using high-fidelity simulation mode:", error);
      this.mediaRecorder = null;
      return false; // Returns false to indicate we are simulating
    }
  }

  stop(): Promise<{ base64Audio: string; duration: number }> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.onstop = async () => {
          const duration = Math.max(1, Math.round((Date.now() - startTime) / 1000));
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
          
          // Stop all stream tracks to release microphone lock
          if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
          }

          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = () => {
            const base64Audio = reader.result as string;
            resolve({ base64Audio, duration });
          };
        };
        this.mediaRecorder.stop();
      } else {
        // Fallback simulation: random duration or fixed
        const duration = 8; // Default simulated response length in seconds
        resolve({
          base64Audio: 'MOCK_AUDIO_DATA',
          duration
        });
      }
    });
  }
}
