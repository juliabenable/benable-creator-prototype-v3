import { useEffect, useRef, useState } from 'react';
import PolaroidPostcard from '../components/PolaroidPostcard.jsx';
import PolaroidBackNote from '../components/PolaroidBackNote.jsx';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function formatSentAt(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Keepsake Deck (design study direction D) — the creator's finished thank-yous
 * as a physical stack. The newest sits on top with the rest fanned behind it;
 * swipe (or use the arrows / arrow keys) to flip through. Tapping the front
 * card flips it to the brand's private note when there is one.
 */
export default function ThankYouDeck({ collabs }) {
  const reduced = prefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dx, setDx] = useState(0);          // live drag offset of the front card
  const [dragging, setDragging] = useState(false);
  const startX = useRef(null);
  const moved = useRef(false);

  const count = collabs.length;
  const current = collabs[index];
  const canFlip = !!current.privateNote;

  function go(delta) {
    const next = Math.min(count - 1, Math.max(0, index + delta));
    if (next === index) return;
    setFlipped(false);
    setIndex(next);
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Enter' || e.key === ' ') { if (canFlip) setFlipped((f) => !f); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Pointer drag: a real move past threshold navigates; a tap (no move) flips.
  function onPointerDown(e) {
    startX.current = e.clientX;
    moved.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e) {
    if (startX.current == null) return;
    const delta = e.clientX - startX.current;
    if (Math.abs(delta) > 4) moved.current = true;
    setDx(delta);
  }
  function onPointerUp() {
    if (startX.current == null) return;
    const delta = dx;
    startX.current = null;
    setDragging(false);
    setDx(0);
    if (Math.abs(delta) > 56) go(delta < 0 ? 1 : -1);
    else if (!moved.current && canFlip) setFlipped((f) => !f);
  }

  const atStart = index === 0;
  const atEnd = index === count - 1;
  const frontStyle = { '--dx': `${dx}px`, '--rot': `${dx * 0.02}deg` };

  return (
    <div className="deck">
      <div className="deck__count">{count} {count === 1 ? 'thank-you' : 'thank-yous'}</div>
      <div className="deck__sub">
        {flipped ? 'their private note' : count > 1 ? 'swipe to flip through your collection' : 'a note from your collab'}
      </div>

      <div className="deck__stage">
        {!atEnd && collabs[index + 2] && (
          <div className="deck__layer deck__layer--back2" aria-hidden="true">
            <PolaroidPostcard {...frontProps(collabs[index + 2])} />
          </div>
        )}
        {!atEnd && collabs[index + 1] && (
          <div className="deck__layer deck__layer--back1" aria-hidden="true">
            <PolaroidPostcard {...frontProps(collabs[index + 1])} />
          </div>
        )}

        <div
          key={index}
          className={'deck__layer deck__layer--front' + (dragging ? ' is-dragging' : '') + (reduced ? ' is-reduced' : '')}
          style={frontStyle}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="button"
          tabIndex={0}
          aria-label={canFlip
            ? (flipped ? `Private note from ${current.brandName}, tap to flip back` : `Thank-you from ${current.brandName}, tap to read their private note`)
            : `Thank-you from ${current.brandName}`}
        >
          <div className={'deck__flip' + (flipped ? ' is-flipped' : '')}>
            <div className="deck__face deck__face--front">
              <PolaroidPostcard {...frontProps(current)} />
            </div>
            <div className="deck__face deck__face--back">
              {current.privateNote && (
                <PolaroidBackNote
                  brandName={current.brandName}
                  message={current.privateNote.message}
                  signoff={current.privateNote.signoff}
                />
              )}
            </div>
          </div>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              className="deck__arrow deck__arrow--prev"
              onClick={() => go(-1)}
              disabled={atStart}
              aria-label="Previous thank-you"
            >‹</button>
            <button
              type="button"
              className="deck__arrow deck__arrow--next"
              onClick={() => go(1)}
              disabled={atEnd}
              aria-label="Next thank-you"
            >›</button>
          </>
        )}
      </div>

      <p className="deck__meta">
        <span className="deck__brand">{current.brandName}</span> · {current.campaignTitle}
        <span className="deck__date">{formatSentAt(current.postcard.sentAt)}</span>
      </p>

      {canFlip && (
        <button type="button" className="deck__hint" onClick={() => setFlipped((f) => !f)}>
          {flipped ? 'back to the photo' : 'tap the card to read their note'}
        </button>
      )}

      {count > 1 && (
        <div className="deck__dots" aria-hidden="true">
          {collabs.map((_, i) => (
            <i key={i} className={i === index ? 'on' : ''} />
          ))}
        </div>
      )}
    </div>
  );
}

function frontProps(c) {
  return {
    thumbnailUrl: c.post.thumbnailUrl,
    photos: c.post.photos,
    platform: c.post.platform,
    brandName: c.brandName,
    message: c.postcard.message,
    signoff: c.postcard.signoff,
    signerAvatar: c.postcard.signerAvatar,
  };
}
