import { useEffect, useRef, useState } from 'react';
import { fixWebmDuration } from '@fix-webm-duration/fix';
import type { Rehearsal, RehearsalType } from '../storage/rehearsals';

type RecordingState = 'idle' | 'requesting' | 'recording' | 'stopping';

function microphoneError(error: unknown) {
  switch (error instanceof DOMException ? error.name : '') {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Mikrofon izni verilmedi. Tarayıcınızın site ayarlarından mikrofona izin verip yeniden deneyin.';
    case 'NotFoundError':
      return 'Mikrofon bulunamadı. Bir mikrofon bağlayıp yeniden deneyin.';
    default:
      return 'Kayıt başlatılamadı. Mikrofon bağlantısını kontrol edip yeniden deneyin.';
  }
}

export function useRehearsalRecorder(onRecording: (recording: Rehearsal) => void, onError: (error: string) => void) {
  const [state, setState] = useState<RecordingState>('idle');
  const [seconds, setSeconds] = useState(0);
  const session = useRef<AbortController | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    session.current?.abort();
    window.clearInterval(timer.current);
    const active = recorder.current;
    if (active) {
      active.onstop = null;
      active.ondataavailable = null;
      active.onerror = null;
      if (active.state !== 'inactive') active.stop();
      active.stream.getTracks().forEach((track) => track.stop());
    }
  }, []);

  async function start(title: string, type: RehearsalType) {
    if (session.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError('Bu tarayıcı ses kaydını desteklemiyor. Güncel bir tarayıcıyla yeniden deneyin.');
      return;
    }

    const request = new AbortController();
    session.current = request;
    setState('requesting');
    let stream: MediaStream | undefined;

    function releaseMicrophone() {
      window.clearInterval(timer.current);
      recorder.current = null;
      stream?.getTracks().forEach((track) => track.stop());
    }

    function finish() {
      if (request.signal.aborted) return;
      session.current = null;
      setState('idle');
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request.signal.aborted) {
        releaseMicrophone();
        return;
      }
      const active = new MediaRecorder(stream);
      recorder.current = active;
      const chunks: Blob[] = [];
      const recordedAt = Date.now();
      const startedAt = performance.now();

      active.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      active.onstop = async () => {
        if (request.signal.aborted || session.current !== request) return;
        releaseMicrophone();
        const elapsed = performance.now() - startedAt;
        if (chunks.length) {
          let audio = new Blob(chunks, { type: active.mimeType || chunks[0].type });
          if (audio.type.startsWith('audio/webm')) {
            // Chromium may omit WebM duration, which constrains seeking in native players.
            audio = await fixWebmDuration(audio, elapsed, { logger: false }).catch(() => audio);
          }
          if (!request.signal.aborted) {
            onRecording({ id: crypto.randomUUID(), title, type, recordedAt, duration: elapsed / 1000, audio, notes: [] });
          }
        } else {
          onError('Ses kaydı boş. Yeniden kayıt almayı deneyin.');
        }
        finish();
      };
      active.onerror = () => {
        if (request.signal.aborted) return;
        releaseMicrophone();
        onError('Ses kaydı kesildi. Mikrofonu kontrol edip yeniden deneyin.');
        finish();
      };

      active.start();
      setSeconds(0);
      setState('recording');
      timer.current = window.setInterval(() => setSeconds((performance.now() - startedAt) / 1000), 250);
    } catch (error) {
      releaseMicrophone();
      if (!request.signal.aborted) onError(microphoneError(error));
      finish();
    }
  }

  function stop() {
    if (recorder.current?.state !== 'recording') return;
    setState('stopping');
    recorder.current.stop();
    window.clearInterval(timer.current);
  }

  return { state, seconds, start, stop };
}
