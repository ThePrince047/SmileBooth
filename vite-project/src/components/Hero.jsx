import { Camera, ImagePlus, LockKeyhole, Video, Star, Heart } from 'lucide-react';
import { layouts } from '../studio';
import './Hero.css';

export default function Hero({ layout, select, open, upload, busy }) {
  const toggleTilt = (e) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--ry', ((e.clientX - rect.left) / rect.width - 0.5) * 20 + 'deg');
    target.style.setProperty('--rx', (0.5 - (e.clientY - rect.top) / rect.height) * 20 + 'deg');
  };
  return (
    <main className="home shell">
      <section className="intro">
        <h1>
          Big smiles.
          <svg className="rays" viewBox="0 0 56 58" fill="none" aria-hidden="true">
            <path
              d="M6 22 15 5M23 32 42 17M32 48 51 45"
              stroke="#ffaf51"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>
          <br />
          <span>
            Tiny strips.
            <svg viewBox="0 0 342 23" fill="none" aria-hidden="true">
              <path
                d="M5 18Q158 -6 337 13"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p>Take photos or upload your favorites. Add a little flair and save your own photo strip.</p>
      </section>
      <div
        className="art"
        onPointerMove={toggleTilt}
        onPointerLeave={(e) => e.currentTarget.removeAttribute('style')}
      >
        <div className="floating">
          <img
            src="/images/booth.webp"
            width="1280"
            height="1280"
            alt="Lavender instant camera beside a strip of three photos of two friends"
            fetchPriority="high"
            draggable="false"
          />
        </div>
        <Star className="sparkle" fill="#ffdc7d" color="#ffbc52" />
        <Heart className="heart" fill="#ffaec6" color="#f289aa" />
        <svg viewBox="0 0 42 54" className="glint" aria-hidden="true">
          <path d="M21 0Q24 24 42 27Q24 30 21 54Q18 30 0 27Q18 24 21 0" fill="currentColor" />
        </svg>
      </div>
      <section className="choose" aria-label="Start your session">
        <h2>Choose a layout</h2>
        <div className="layouts">
          {layouts.map((item) => (
            <button
              key={item.id}
              disabled={busy}
              aria-pressed={layout === item}
              onClick={() => select(item)}
            >
              {item.video ? (
                <Video size={28} />
              ) : (
                <span className={'layoutIcon ' + item.id}>
                  {Array.from({ length: item.count }, (_, i) => (
                    <i key={i} />
                  ))}
                </span>
              )}
              {item.name}
            </button>
          ))}
        </div>
        <div className="row actions">
          <button disabled={busy} className="primary" onClick={open}>
            {layout.video ? <Video /> : <Camera />}
            {layout.video ? 'Open video booth' : 'Open booth'}
          </button>
          {!layout.video && (
            <button className="secondary" disabled={busy} onClick={() => upload()}>
              <ImagePlus />
              {busy ? 'Loading…' : 'Upload photos'}
            </button>
          )}
        </div>
        <small>
          <LockKeyhole size={15} />{' '}
          {layout.video
            ? 'Record up to 60 seconds on this device.'
            : 'Your photos stay on your device.'}
        </small>
      </section>
    </main>
  );
}
