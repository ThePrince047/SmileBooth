import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Download, ImagePlus, RotateCcw, Share2 } from 'lucide-react';
import { download, renderPrint, layouts } from '../studio';
import Filters from './Filters';
import './PhotoStudio.css';
const frames = ['#ffffff', '#252235', '#ded1ff', '#f9c8d8', '#b9e9dc', '#ffdf99', '#c5dffa'];
const marks = ['', '♥', '✦', '☀', '☺'];
function Clip({ movie }) {
  const player = useRef(null);
  useEffect(() => {
    const url = URL.createObjectURL(movie);
    player.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [movie]);
  return <video className="clip" ref={player} playsInline controls loop />;
}
export default function PhotoStudio({
  layout,
  select,
  photos,
  setPhotos,
  movie,
  print,
  setPrint,
  index,
  upload,
  open,
  exit,
  busy,
}) {
  const [active, setActive] = useState(index ?? 0);
  const [format, setFormat] = useState('jpeg');
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const sheet = useRef(null);
  const has = photos[active];
  const left = layout.count - photos.filter(Boolean).length;
  const update = (patch) => setPrint({ ...print, ...patch });
  const edit = (patch) =>
    setPhotos(photos.map((item, i) => (i === active ? { ...item, ...patch } : item)));
  function swap(to) {
    const next = [...photos];
    next[active] = photos[to];
    next[to] = has;
    setPhotos(next);
    setActive(to);
  }
  useLayoutEffect(() => {
    if (movie) return;
    let alive = true;
    const render = () => {
      if (alive) renderPrint(sheet.current, layout, photos, print);
    };
    render();
    document.fonts.ready.then(render);
    return () => {
      alive = false;
    };
  }, [photos, layout, print, movie]);
  async function save(share) {
    setExporting(true);
    setError('');
    try {
      const blob =
        movie ||
        (await new Promise((resolve) => sheet.current.toBlob(resolve, 'image/' + format, 0.95)));
      if (!blob) throw new Error();
      if (share) {
        const ext = movie ? (blob.type.startsWith('video/mp4') ? 'mp4' : 'webm') : format;
        const files = [new File([blob], 'SmileBooth.' + ext, { type: blob.type.split(';')[0] })];
        if (!navigator.canShare?.({ files })) {
          setError('File sharing is unavailable here. Use Download instead.');
          return;
        }
        await navigator.share({ files });
      } else download(blob);
    } catch (e) {
      if (e.name !== 'AbortError') setError('Could not save this file. Try downloading it again.');
    } finally {
      setExporting(false);
    }
  }
  const date = new Date().toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const locked = busy || exporting;
  return (
    <main className="workspace shell">
      <div className="between bar">
        <button onClick={exit} disabled={locked}>
          <RotateCcw />
          Start over
        </button>
        <h1>{movie ? 'Your video' : 'Your print'}</h1>
        <span>{layout.name}</span>
      </div>
      <div className={'columns ' + (movie ? 'movie' : '')}>
        <section className="previewBox">
          <div className="paper">
            {movie ? (
              <Clip movie={movie} />
            ) : (
              <canvas ref={sheet} aria-label="Print preview" role="img" />
            )}
          </div>
          {left > 0 ? (
            <div className="row actions">
              <button disabled={locked} className="primary" onClick={() => upload()}>
                <ImagePlus />
                Add {left} more
              </button>
              <button disabled={locked} className="secondary" onClick={() => open()}>
                <Camera />
                Use camera
              </button>
            </div>
          ) : (
            <div className="row actions">
              {!movie && (
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  aria-label="Download format"
                >
                  <option value="jpeg">JPG</option>
                  <option value="png">PNG</option>
                </select>
              )}
              {movie && (
                <button className="secondary" onClick={() => open()}>
                  Record again
                </button>
              )}
              <button className="primary" disabled={locked} onClick={() => save(false)}>
                <Download />
                Download
              </button>
              {navigator.share && navigator.canShare && (
                <button
                  className="circle"
                  aria-label="Share"
                  disabled={locked}
                  onClick={() => save(true)}
                >
                  <Share2 />
                </button>
              )}
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </section>
        {!movie && (
          <fieldset className="panel editor" disabled={locked}>
            <div className="between">
              <h2>Style your print</h2>
              {layout.count === 4 && (
                <button
                  className="link"
                  onClick={() => select(layout.id === 'grid' ? layouts[2] : layouts[3])}
                >
                  {layout.id === 'grid' ? 'Switch to strip' : 'Switch to grid'}
                </button>
              )}
            </div>
            <h3>Frame color</h3>
            <div className="swatches">
              {frames.map((color, i) => (
                <button
                  key={color}
                  aria-label={['White', 'Ink', 'Lavender', 'Pink', 'Mint', 'Honey', 'Sky'][i]}
                  aria-pressed={color === print.color}
                  style={{ backgroundColor: color }}
                  onClick={() => update({ color })}
                />
              ))}
              <input
                type="color"
                aria-label="Custom frame color"
                value={print.color}
                onChange={(e) => update({ color: e.target.value })}
              />
            </div>
            <label className="caption">
              Caption
              <input
                maxLength={44}
                value={print.caption}
                placeholder="Write a caption"
                onChange={(e) => update({ caption: e.target.value })}
              />
            </label>
            <div className="row marks">
              {marks.map((mark, i) => (
                <button
                  key={mark}
                  aria-label={['No symbol', 'Heart', 'Star', 'Sun', 'Smile'][i]}
                  aria-pressed={print.stamp === mark}
                  onClick={() => update({ stamp: mark })}
                >
                  {mark || 'Off'}
                </button>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={!!print.date}
                  onChange={(e) => update({ date: e.target.checked ? date : '' })}
                />{' '}
                Date
              </label>
            </div>
            <hr />
            <h2>Edit a photo</h2>
            <div className="row controls">
              {Array.from({ length: layout.count }, (_, i) => (
                <button
                  key={i}
                  aria-label={'Photo ' + (i + 1)}
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                >
                  {i + 1}
                  {!photos[i] ? ' +' : ''}
                </button>
              ))}
              {layout.count > 1 && (
                <>
                  <button aria-label="Move earlier" disabled={!active} onClick={() => swap(active - 1)}>
                    <ArrowLeft />
                  </button>
                  <button
                    aria-label="Move later"
                    disabled={active === layout.count - 1}
                    onClick={() => swap(active + 1)}
                  >
                    <ArrowRight />
                  </button>
                </>
              )}
            </div>
            <div className="row controls">
              <button onClick={() => open(active)}>
                <Camera />
                {has ? 'Retake' : 'Take photo'}
              </button>
              <button onClick={() => upload(active)}>
                <ImagePlus />
                {has ? 'Replace' : 'Upload'}
              </button>
            </div>
            {has && (
              <>
                <div className="sliders">
                  {[
                    ['zoom', 'Zoom', 1, 3, 0.01],
                    ['x', 'Horizontal', 0, 100, 1],
                    ['y', 'Vertical', 0, 100, 1],
                  ].map(([key, label, min, max, step]) => (
                    <label key={key}>
                      {label}
                      <input
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={has[key]}
                        onChange={(e) => edit({ [key]: Number(e.target.value) })}
                      />
                    </label>
                  ))}
                </div>
                <div className="between">
                  <h3>Filter</h3>
                  <button className="link" onClick={() => edit({ x: 50, y: 50, zoom: 1, filter: 0 })}>
                    Reset edits
                  </button>
                </div>
                <Filters value={has.filter} onChange={(filter) => edit({ filter })} />
              </>
            )}
          </fieldset>
        )}
      </div>
    </main>
  );
}
