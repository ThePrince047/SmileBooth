import { useState, useRef, useEffect } from 'react';
import { Moon, Sun, CircleHelp, X, Camera, Palette, Download, ArrowLeft } from 'lucide-react';
import Hero from './components/Hero';
import PhotoBooth from './components/PhotoBooth';
import PhotoStudio from './components/PhotoStudio';
import { layouts, loadPhoto } from './studio';

function Modal({ children, close, title }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="between">
          <h2>{title}</h2>
          <button aria-label="Close" className="circle" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
const existing = (photos) => photos.some(Boolean);
export default function App() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
  const [page, setPage] = useState('home');
  const [modal, setModal] = useState('');
  const [layout, select] = useState(layouts[1]);
  const [photos, setPhotos] = useState([]);
  const [movie, setMovie] = useState(null);
  const [index, setIndex] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [print, setPrint] = useState({ color: '#ffffff', caption: 'SmileBooth', stamp: '', date: '' });
  const file = useRef(null);
  const replace = useRef(null);
  useEffect(() => {
    const mode = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem('smile-theme', mode);
    } catch {
      /* Private mode */
    }
  }, [dark]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  function home() {
    setModal('');
    setPage('home');
    setPhotos([]);
    setMovie(null);
    setIndex(null);
    setError('');
    setPrint({ color: '#ffffff', caption: 'SmileBooth', stamp: '', date: '' });
  }
  function exit() {
    if (existing(photos) || movie) setModal('discard');
    else home();
  }
  function open(slot = null) {
    setError('');
    setIndex(slot);
    setPage('camera');
  }
  function upload(slot = null) {
    setError('');
    replace.current = slot;
    file.current.multiple = slot === null;
    file.current.click();
  }
  async function onFiles(e) {
    const files = Array.from(e.target.files);
    e.target.value = '';
    if (!files.length) return;
    const slots =
      replace.current === null
        ? Array.from({ length: layout.count }, (_, i) => i).filter((i) => !photos[i])
        : [replace.current];
    if (files.length > slots.length) {
      setError(
        'Choose up to ' +
          slots.length +
          ' photo' +
          (slots.length === 1 ? '' : 's') +
          ' for this layout.',
      );
      return;
    }
    setBusy(true);
    try {
      const next = [...photos];
      for (const [i, item] of files.entries()) next[slots[i]] = await loadPhoto(item);
      setPhotos(next);
      setIndex(slots[0]);
      setPage('edit');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="shell between">
        <button
          className="logo"
          onClick={exit}
          aria-disabled={busy || page === 'camera'}
          disabled={busy || page === 'camera'}
          aria-label="SmileBooth home"
        >
          <img src="/favicon.svg" alt="" />
          Smile<span>Booth</span>
        </button>
        <div className="row">
          <button className="help" onClick={() => setModal('help')} aria-label="How it works">
            <CircleHelp size={19} />
            <span>How it works</span>
          </button>
          <button
            className="circle"
            aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      <input
        hidden
        type="file"
        ref={file}
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={onFiles}
      />
      {error && (
        <div className="warning shell between" role="alert">
          {error}
          <button aria-label="Dismiss error" onClick={() => setError('')}>
            <X />
          </button>
        </div>
      )}
      {page === 'home' ? (
        <Hero
          layout={layout}
          select={(l) => {
            select(l);
            setError('');
          }}
          open={() => open()}
          upload={upload}
          busy={busy}
        />
      ) : page === 'camera' ? (
        <PhotoBooth
          layout={layout}
          index={index}
          photos={photos}
          upload={() => upload(index)}
          busy={busy}
          back={() => {
            setError('');
            if (existing(photos) || movie) setPage('edit');
            else home();
          }}
          finish={(shots, blob) => {
            setPhotos(shots);
            setMovie(blob);
            setPage('edit');
          }}
        />
      ) : (
        <PhotoStudio
          {...{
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
          }}
        />
      )}
      {page === 'home' && (
        <footer className="shell">
          Made with <span>♥</span> by Prince Solanki
        </footer>
      )}
      {modal === 'help' && (
        <Modal title="How it works" close={() => setModal('')}>
          <div className="guide">
            <p>
              <Camera />
              <span>
                <strong>Choose your format</strong>Pick a layout and open the camera, or upload your own
                photos. Video mode records up to one minute.
              </span>
            </p>
            <p>
              <Palette />
              <span>
                <strong>Make it yours</strong>Choose a timer and filter. Select any shot in the editor
                to adjust its crop, retake it or replace it.
              </span>
            </p>
            <p>
              <Download />
              <span>
                <strong>Save your favorite</strong>Customize the frame and download your strip. Photos
                and videos stay in this tab until you leave or start over.
              </span>
            </p>
          </div>
          <button className="primary full" onClick={() => setModal('')}>
            Got it
          </button>
        </Modal>
      )}
      {modal === 'discard' && (
        <Modal title="Start over?" close={() => setModal('')}>
          <p>This will clear the current session. Save anything you want to keep first.</p>
          <div className="row">
            <button className="secondary" onClick={() => setModal('')}>
              <ArrowLeft />
              Keep editing
            </button>
            <button className="primary" onClick={home}>
              Start over
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
