'use client';
import { useEffect, useRef, useState } from 'react';

// A free live selfie check that runs in the browser with Google's open-source face tracker (MediaPipe).
// She follows three random prompts (blink, turn left, turn right, smile). When all pass, one clear
// front-facing frame and a short video of the whole check are handed back for upload. An admin reviews both.
// It stops a photo held up to the camera; it is weaker than paid services against replayed videos.

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

type Challenge = 'blink' | 'left' | 'right' | 'smile';
const SAY: Record<Challenge, string> = { blink: 'Blink twice', left: 'Turn your head left', right: 'Turn your head right', smile: 'Give a big smile' };

function pick(): Challenge[] {
  const all: Challenge[] = ['blink', 'left', 'right', 'smile'];
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, 3);
}

export default function Liveness({ onPass }: { onPass: (frame: Blob, clip: Blob | null) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [msg, setMsg] = useState('Ready when you are');
  const [running, setRunning] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  async function start() {
    setRunning(true);
    setMsg('Starting the camera');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false });
    } catch {
      setMsg('Camera blocked. Allow the camera and try again.');
      setRunning(false);
      return;
    }
    const v = video.current!;
    v.srcObject = stream;
    // Record the whole check so a person can watch it during review.
    let rec: MediaRecorder | null = null;
    const chunks: Blob[] = [];
    if (typeof MediaRecorder !== 'undefined') {
      const type = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t));
      try { rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 600_000 }); } catch { rec = null; }
      if (rec) { rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); }; rec.start(1000); }
    }
    const finishClip = () => new Promise<Blob | null>(res => {
      if (!rec || rec.state === 'inactive') return res(chunks.length ? new Blob(chunks, { type: rec?.mimeType || 'video/webm' }) : null);
      rec.onstop = () => res(chunks.length ? new Blob(chunks, { type: rec!.mimeType || 'video/webm' }) : null);
      rec.stop();
    });
    await v.play();
    setMsg('Loading the face check');
    const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
    const files = await FilesetResolver.forVisionTasks(WASM);
    const lm = await FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numFaces: 2,
      outputFaceBlendshapes: true,
    });

    const steps = pick();
    let step = 0, hold = 0, blinks = 0, eyesWereClosed = false, lostSince = 0, raf = 0;
    const started = performance.now();
    let stopped = false;
    const stop = () => { stopped = true; cancelAnimationFrame(raf); if (rec && rec.state !== 'inactive') rec.stop(); stream.getTracks().forEach(t => t.stop()); lm.close(); };
    stopRef.current = stop;
    setMsg(SAY[steps[0]]);

    const tick = () => {
      if (stopped) return;
      const now = performance.now();
      if (now - started > 30000) { stop(); setMsg('Took too long. Try again in good light.'); setRunning(false); return; }
      const res = lm.detectForVideo(v, now);
      const faces = res.faceLandmarks || [];
      if (faces.length !== 1) {
        if (!lostSince) lostSince = now;
        if (now - lostSince > 800) setMsg(faces.length > 1 ? 'Only one face, please' : 'Keep your face in the circle');
        raf = requestAnimationFrame(tick); return;
      }
      if (lostSince) { lostSince = 0; setMsg(step < steps.length ? SAY[steps[step]] : 'Look straight at the camera'); }
      const pts = faces[0];
      const shapes: Record<string, number> = {};
      (res.faceBlendshapes?.[0]?.categories || []).forEach(c => { shapes[c.categoryName] = c.score; });
      // Head turn: where the nose sits between the two cheeks, in the mirrored view she sees.
      const nose = 1 - pts[1].x, l = 1 - pts[454].x, r = 1 - pts[234].x;
      const ratio = (nose - l) / (r - l || 1);
      const eyesClosed = (shapes.eyeBlinkLeft || 0) > 0.5 && (shapes.eyeBlinkRight || 0) > 0.5;
      const smiling = ((shapes.mouthSmileLeft || 0) + (shapes.mouthSmileRight || 0)) / 2 > 0.6;

      if (step < steps.length) {
        const want = steps[step];
        let ok = false;
        if (want === 'blink') {
          if (eyesClosed) eyesWereClosed = true;
          if (!eyesClosed && eyesWereClosed) { blinks++; eyesWereClosed = false; }
          ok = blinks >= 2;
        }
        if (want === 'left') ok = ratio < 0.33;
        if (want === 'right') ok = ratio > 0.67;
        if (want === 'smile') ok = smiling;
        hold = ok ? hold + 1 : 0;
        if (hold >= 3 || (want === 'blink' && ok)) {
          step++; hold = 0;
          setMsg(step < steps.length ? SAY[steps[step]] : 'Now look straight at the camera');
        }
      } else if (ratio > 0.42 && ratio < 0.58 && !eyesClosed) {
        hold++;
        if (hold >= 5) {
          const c = document.createElement('canvas');
          c.width = v.videoWidth; c.height = v.videoHeight;
          c.getContext('2d')!.drawImage(v, 0, 0);
          stopped = true;
          setMsg('Checked');
          finishClip().then(clip => {
            stop();
            setRunning(false);
            c.toBlob(b => b && onPass(b, clip), 'image/jpeg', 0.9);
          });
          return;
        }
      } else hold = 0;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  return (
    <>
      <div className="selfie">
        <div className="ring" />
        <video ref={video} className="cam" playsInline muted />
        <div className="msg" style={{ position: 'relative', textShadow: '0 1px 4px #000' }}>{msg}</div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <button className="btn" type="button" onClick={start} disabled={running}>{running ? 'Checking' : 'Start the check'}</button>
      </div>
    </>
  );
}
