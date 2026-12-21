import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Video,
  SwitchCamera,
  FlipHorizontal2,
  Mic,
  MicOff,
  ImagePlus,
  Square,
  Timer,
} from 'lucide-react';
import { canvas, capture, photo, draw, filters } from '../studio';
import Filters from './Filters';
import './PhotoBooth.css';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const supported = typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
const stopTracks = (stream) => stream?.getTracks().forEach((t) => t.stop());

export default function PhotoBooth({ layout, index, photos, back, upload, busy, finish }) {
  const video = useRef(null),
    run = useRef(0),
    stop = useRef(null);
  const [camera, setCamera] = useState({ facing: 'user', mic: false });
  const [mirror, setMirror] = useState(true);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState(photos[index]?.filter || 0);
  const [timer, setTimer] = useState(3);
  const [count, setCount] = useState(null);
  const [shot, setShot] = useState(0);
  const [taking, setTaking] = useState(false);
  const [elapsed, setElapsed] = useState(null);
  const slots =
    index === null
      ? Array.from({ length: layout.count }, (_, i) => i).filter((i) => !photos[i])
      : [index];
  const recording = elapsed !== null;
  const cancel = () => {
    run.current++;
    stop.current?.();
    setCount(null);
    setTaking(false);
    setShot(0);
    setElapsed(null);
  };
  useEffect(() => {
    const player = video.current,
      sequence = run;
    let closed = false,
      stream;
    const fail = (msg) => {
      if (closed) return;
      cancel();
      setReady(false);
      setMessage(msg);
      stopTracks(stream);
    };
    async function start() {
      setMessage('');
      setReady(false);
      if (layout.video && !supported)
        return fail('Video recording is unavailable in this browser. Try a photo layout instead.');
      if (!navigator.mediaDevices?.getUserMedia)
        return fail('Camera access needs HTTPS and a supported browser.');
      try {
        await Promise.resolve();
        if (closed) return;
        const feed = await navigator.mediaDevices.getUserMedia({
          audio: camera.mic,
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: { ideal: camera.facing },
          },
        });
        if (closed) {
          stopTracks(feed);
          return;
        }
        stream = feed;
        const track = feed.getVideoTracks()[0];
        const actual = track.getSettings?.().facingMode;
        setMirror((actual || camera.facing) === 'user');
        track.onended = () => fail('The camera disconnected. Reconnect it and retry.');
        player.srcObject = stream;
        await player.play();
        if (!closed) setReady(true);
      } catch (e) {
        fail(
          e.name === 'NotAllowedError'
            ? 'Access was denied. Allow the camera' +
                (camera.mic ? ' and microphone' : '') +
                ' in your browser settings and retry.'
            : 'Could not start the camera. Close other camera apps or select a different source.',
        );
      }
    }
    start();
    return () => {
      closed = true;
      sequence.current++;
      stop.current?.();
      stopTracks(stream);
      player.srcObject = null;
    };
  }, [camera, layout.video]);
  function record(token) {
    const source = video.current;
    const output = canvas(1280, 960),
      ctx = output.getContext('2d');
    const frame = photo(source, filter);
    const stream = output.captureStream(30);
    source.srcObject.getAudioTracks().forEach((track) => stream.addTrack(track.clone()));
    const mimeType = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((t) =>
      MediaRecorder.isTypeSupported(t),
    );
    let recorder, raf, tick, limit;
    const cleanup = () => {
      clearTimeout(limit);
      clearInterval(tick);
      cancelAnimationFrame(raf);
      stopTracks(stream);
      stop.current = null;
    };
    function fail() {
      cleanup();
      if (run.current === token) {
        cancel();
        setMessage('Recording failed in this browser. Retry or use photo mode.');
      }
    }
    try {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onerror = fail;
      recorder.onstop = () => {
        cleanup();
        if (run.current !== token) return;
        if (!chunks.length) {
          fail();
          return;
        }
        finish([], new Blob(chunks, { type: recorder.mimeType || chunks[0].type }));
      };
      function render() {
        if (recorder.state !== 'recording') return;
        draw(ctx, frame, 0, 0, output.width, output.height, mirror);
        raf = requestAnimationFrame(render);
      }
      recorder.start();
      const start = Date.now();
      setElapsed(0);
      tick = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 250);
      stop.current = () => {
        if (recorder.state === 'recording') recorder.stop();
        clearTimeout(limit);
        clearInterval(tick);
        cancelAnimationFrame(raf);
      };
      limit = setTimeout(stop.current, 60000);
      render();
    } catch {
      fail();
    }
  }
  async function shoot() {
    if (!ready || taking) return;
    const token = ++run.current;
    setTaking(true);
    const next = [...photos];
    try {
      for (let i = 0; i < (layout.video ? 1 : slots.length); i++) {
        setShot(i);
        for (let n = timer; n > 0; n--) {
          setCount(n);
          await delay(1000);
          if (token !== run.current) return;
        }
        setCount(null);
        if (layout.video) {
          record(token);
          return;
        }
        next[slots[i]] = capture(video.current, mirror, filter);
        setCount('✓');
        await delay(i === slots.length - 1 ? 320 : 850);
        if (token !== run.current) return;
      }
      finish(next, null);
    } catch (e) {
      cancel();
      setMessage(e.message);
    }
  }
  return (
    <main className="workspace shell">
      <div className="between bar">
        <button onClick={back} disabled={busy || recording}>
          <ArrowLeft /> Back
        </button>
        <h1>
          {layout.video
            ? 'Video booth'
            : index === null
              ? 'Photo booth'
              : 'Retake photo ' + (index + 1)}
        </h1>
        <span>{layout.video ? '60s max' : shot + 1 + ' / ' + slots.length}</span>
      </div>
      <div className="columns">
        <div className="cameraArea">
          <div className="viewfinder">
            <video
              ref={video}
              playsInline
              muted
              aria-label="Camera preview"
              style={{ transform: mirror ? 'scaleX(-1)' : 'none', filter: filters[filter][1] }}
            />
            {!ready && !message && <p role="status">Waiting for camera access…</p>}
            {message && (
              <div className="camError" role="alert">
                <p>{message}</p>
                <div className="row">
                  <button className="secondary" onClick={() => setCamera({ ...camera })}>
                    Retry
                  </button>
                  {!layout.video && (
                    <button disabled={busy} className="primary" onClick={upload}>
                      <ImagePlus />
                      Upload photos
                    </button>
                  )}
                </div>
              </div>
            )}
            {count !== null && (
              <b className="count" key={count} aria-live="polite">
                {count}
              </b>
            )}
            {recording && <span className="recording">● REC &nbsp; {elapsed}s</span>}
          </div>
          <div className="row captureActions">
            {taking ? (
              <button className="primary" onClick={recording ? () => stop.current?.() : cancel}>
                <Square size={16} fill="currentColor" />
                {recording ? 'Stop recording' : 'Cancel'}
              </button>
            ) : (
              <button className="primary" disabled={!ready || !!message || busy} onClick={shoot}>
                {layout.video ? <Video /> : <Camera />}
                {layout.video
                  ? 'Record video'
                  : slots.length === 1
                    ? 'Take photo'
                    : 'Take ' + slots.length + ' photos'}
              </button>
            )}
          </div>
        </div>
        <fieldset className="panel" disabled={taking || busy}>
          <h2>Camera</h2>
          <div className="row controls">
            <button aria-pressed={mirror} onClick={() => setMirror(!mirror)}>
              <FlipHorizontal2 />
              Mirror
            </button>
            <button
              onClick={() =>
                setCamera({ ...camera, facing: camera.facing === 'user' ? 'environment' : 'user' })
              }
            >
              <SwitchCamera />
              Flip
            </button>
            {layout.video && (
              <button
                aria-pressed={camera.mic}
                onClick={() => setCamera({ ...camera, mic: !camera.mic })}
              >
                {camera.mic ? <Mic /> : <MicOff />}Mic {camera.mic ? 'on' : 'off'}
              </button>
            )}
          </div>
          <h3>
            <Timer />
            Countdown
          </h3>
          <div className="row controls">
            {[0, 3, 5, 10].map((t) => (
              <button key={t} aria-pressed={timer === t} onClick={() => setTimer(t)}>
                {t ? t + 's' : 'Off'}
              </button>
            ))}
          </div>
          <h3>Filter</h3>
          <Filters value={filter} onChange={setFilter} />
        </fieldset>
      </div>
    </main>
  );
}
