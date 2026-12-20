import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Lightbox({ label, onClose, onPrevious, onNext, children }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const focusLastControl = () => {
    const controls = dialogRef.current.querySelectorAll("button:not([disabled]), video[controls]");
    controls[controls.length - 1]?.focus();
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    closeRef.current.focus();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="image-lightbox"
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        // Keep arrow keys available to native video controls.
        if (event.target instanceof HTMLVideoElement) return;
        if (event.key === "ArrowLeft" && onPrevious) {
          event.preventDefault();
          onPrevious();
        }
        if (event.key === "ArrowRight" && onNext) {
          event.preventDefault();
          onNext();
        }
      }}
    >
      <span className="visually-hidden" tabIndex={0} onFocus={focusLastControl} />
      <button
        ref={closeRef}
        className="image-lightbox__close"
        type="button"
        onClick={onClose}
        aria-label="Close image"
      >
        Close
      </button>
      {onPrevious && (
        <button className="image-lightbox__nav image-lightbox__nav--previous"
          type="button" onClick={onPrevious} aria-label="Previous image">
          ‹
        </button>
      )}
      {children}
      {onNext && (
        <button className="image-lightbox__nav image-lightbox__nav--next"
          type="button" onClick={onNext} aria-label="Next image">
          ›
        </button>
      )}
      <span className="visually-hidden" tabIndex={0} onFocus={() => closeRef.current?.focus()} />
    </dialog>,
    document.body,
  );
}
