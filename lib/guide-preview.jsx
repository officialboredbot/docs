"use client";

import Image from "next/image";
import { Children, createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiLink, FiChevronLeft, FiChevronRight, FiMaximize, FiMinus, FiPlus, FiX, FiZoomIn } from "react-icons/fi";

const StepsContext = createContext(null);

// Discord previews use a 2x display at 80% zoom. Match the client at 100%.
const discordScale = 2 * 0.8;

function displayWidth(src, pixels) {
  return /\/(?:discord-|activity-)/.test(src) ? Math.round(pixels / discordScale) : pixels;
}

export function PreviewSteps({ labels, children }) {
  const id = useId();
  const tabs = useRef([]);
  const slides = useRef([]);
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(null);
  const items = Children.toArray(children).filter(child => typeof child !== "string" || child.trim());
  if (items.length !== labels.length) {
    throw new Error(`Expected ${labels.length} Discord examples for ${labels.join(", ")}`);
  }

  useEffect(() => {
    // A gallery link can point to a step that starts out hidden.
    function revealExample() {
      const target = window.location.hash.slice(1);
      if (!target.startsWith("example-")) return;
      const position = slides.current.findIndex(slide => slide?.anchor.id === target);
      if (position < 0) return;
      setIndex(position);
      tabs.current[position]?.scrollIntoView({ block: "start" });
    }
    revealExample();
    window.addEventListener("hashchange", revealExample);
    // Search navigates within the page using pushState, which skips hashchange.
    window.navigation?.addEventListener("currententrychange", revealExample);
    return () => {
      window.removeEventListener("hashchange", revealExample);
      window.navigation?.removeEventListener("currententrychange", revealExample);
    };
  }, []);

  function select(event, current) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: items.length - 1 }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    const position = (next + items.length) % items.length;
    setIndex(position);
    tabs.current[position].focus({ preventScroll: true });
  }

  function open(position) {
    const item = slides.current[position];
    if (!item) return;
    setIndex(position);
    setExpanded(item);
  }

  function close() {
    setExpanded(null);
    requestAnimationFrame(() => slides.current[index]?.anchor.focus({ preventScroll: true }));
  }

  return (
    <div className="guide-steps">
      <div role="tablist" aria-label={`Discord examples, ${labels.join(", ")}`}>
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            ref={node => { tabs.current[i] = node; }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={index === i}
            aria-controls={`${id}-image-${i}`}
            tabIndex={index === i ? 0 : -1}
            onKeyDown={event => select(event, i)}
            onClick={() => setIndex(i)}
          >{label}</button>
        ))}
      </div>
      {items.map((child, i) => (
        <div key={labels[i]} role="tabpanel" id={`${id}-image-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={index !== i}>
          <StepsContext.Provider value={{ slides, open, position: i }}>{child}</StepsContext.Provider>
        </div>
      ))}
      {expanded && createPortal(
        <PreviewDialog anchorId={expanded.anchor.id} src={expanded.src} alt={expanded.alt} onClose={close}
          steps={{ index, labels, open }} />,
        document.body
      )}
    </div>
  );
}

function ExampleLink({ anchorId }) {
  const [result, setResult] = useState("");
  const field = useRef(null);
  useEffect(() => {
    if (result === "copied") {
      const timer = setTimeout(() => setResult(""), 2200);
      return () => clearTimeout(timer);
    }
    field.current?.select();
  }, [result]);

  async function copy() {
    const url = new URL(window.location.pathname, window.location.origin);
    url.hash = anchorId;
    try {
      await navigator.clipboard.writeText(url.href);
      setResult("copied");
    } catch {
      setResult(url.href);
      field.current?.select();
    }
  }

  const copied = result === "copied";
  const label = copied ? "Link copied" : "Copy link to this example";
  return (
    <>
      <button type="button" title={label} aria-label={label} onClick={copy}>
        {copied ? <FiCheck aria-hidden /> : <FiLink aria-hidden />}
      </button>
      <span className="example-link-status" role="status">{copied ? "Link copied" : ""}</span>
      {result && !copied && (
        <input className="example-link-fallback" ref={field} readOnly value={result}
          aria-label="Copy this link to the example" onFocus={event => event.currentTarget.select()} />
      )}
    </>
  );
}

function PreviewDialog({ anchorId, src, alt, onClose, steps }) {
  const dialog = useRef(null);
  const viewport = useRef(null);
  const image = useRef(null);
  const drag = useRef(null);
  const swipe = useRef(null);
  const [scale, setScale] = useState(1);
  const [size, setSize] = useState(null);

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  function resize(next, point) {
    const pane = viewport.current;
    const picture = image.current;
    next = Math.min(4, Math.max(1, next));
    if (next === scale) return;
    if (!picture.clientWidth || !picture.clientHeight) return;
    const bounds = picture.getBoundingClientRect();
    const x = point ? (point.clientX - bounds.left) / bounds.width
      : (pane.scrollLeft + pane.clientWidth / 2 - picture.parentElement.offsetLeft) / picture.clientWidth;
    const y = point ? (point.clientY - bounds.top) / bounds.height
      : (pane.scrollTop + pane.clientHeight / 2 - picture.parentElement.offsetTop) / picture.clientHeight;
    setScale(next);
    requestAnimationFrame(() => {
      if (!picture.isConnected) return;
      pane.scrollLeft = x * picture.clientWidth - pane.clientWidth / 2;
      pane.scrollTop = y * picture.clientHeight - pane.clientHeight / 2;
    });
  }

  function move(offset) {
    const next = (steps.index + offset + steps.labels.length) % steps.labels.length;
    setSize(null);
    setScale(1);
    drag.current = null;
    viewport.current.scrollTo(0, 0);
    steps.open(next);
  }

  function endSwipe(event) {
    const start = swipe.current;
    swipe.current = null;
    if (!start || !steps || scale !== 1 || event.touches.length) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 2 * Math.abs(dy)) {
      move(dx < 0 ? 1 : -1);
    }
  }

  function shortcut(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || ["INPUT", "VIDEO"].includes(event.target.tagName)) return;
    if (steps && scale === 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    const shortcuts = { "+": scale + .5, "=": scale + .5, "-": scale - .5, "0": 1 };
    if (!Object.hasOwn(shortcuts, event.key)) return;
    event.preventDefault();
    resize(shortcuts[event.key]);
  }

  return (
    <dialog
      ref={dialog}
      className="guide-dialog"
      data-steps={steps ? "true" : undefined}
      aria-label={alt || "Image preview"}
      onKeyDown={shortcut}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current || event.target === viewport.current) onClose();
      }}
    >
      <div role="group" aria-label="Image controls">
        <button aria-label="Zoom out" title="Zoom out (-)" disabled={scale <= 1} onClick={() => resize(scale - 0.5)}><FiMinus /></button>
        <output aria-label="Zoom relative to fit">{scale}×</output>
        <button aria-label="Zoom in" title="Zoom in (+)" disabled={scale >= 4} onClick={() => resize(scale + 0.5)}><FiPlus /></button>
        <button aria-label="Fit to screen" title="Fit to screen (0)" onClick={() => resize(1)}><FiMaximize /></button>
        {anchorId && <ExampleLink key={anchorId} anchorId={anchorId} />}
        <button aria-label="Close preview" title="Close (Esc)" onClick={onClose} autoFocus><FiX /></button>
      </div>
      <div
        ref={viewport}
        className="preview-window"
        tabIndex={0}
        role="region"
        aria-label="Image"
        data-fit={scale === 1 || undefined}
        onTouchStart={event => {
          const touch = event.touches[0];
          swipe.current = steps && scale === 1 && event.touches.length === 1
            ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={endSwipe}
      >
        <div className="preview-canvas" style={{ ...size, "--zoom": scale }}>
          <img
            key={src}
            ref={image}
            src={src}
            alt={alt}
            onLoad={({ currentTarget }) => {
              const { naturalWidth: width, naturalHeight: height } = currentTarget;
              setSize({ "--image-width": displayWidth(src, width) + "px", "--image-ratio": width / height });
            }}
            data-enlarged={scale > 1 || undefined}
            draggable={false}
            onPointerDown={(event) => {
              drag.current = null;
              if (scale === 1 || event.pointerType !== "mouse" || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              const pane = viewport.current;
              drag.current = { x: event.clientX, y: event.clientY, left: pane.scrollLeft, top: pane.scrollTop };
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) + Math.abs(dy) < 4 && !start.moved) return;
              start.moved = true;
              viewport.current.scrollTo(start.left - dx, start.top - dy);
            }}
            onClick={(event) => {
              if (!drag.current?.moved) resize(scale > 1 ? 1 : 2, event);
            }}
          />
        </div>
      </div>
      {steps && (
        <div className="preview-switch">
          <button aria-label="Previous example" onClick={() => move(-1)}><FiChevronLeft /></button>
          <span aria-live="polite" aria-atomic="true">
            {steps.labels[steps.index]} <span>{steps.index + 1} / {steps.labels.length}</span>
          </span>
          <button aria-label="Next example" onClick={() => move(1)}><FiChevronRight /></button>
        </div>
      )}
    </dialog>
  );
}

export function GuidePreview({ src, alt = "", ...props }) {
  const group = useContext(StepsContext);
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  function close() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  const asset = typeof src === "string" ? { src, width: props.width } : (src.default ?? src);
  const url = asset.src;
  // Keep links stable when Next adds a content hash to the filename.
  const example = url.match(/\/(?:discord-)?([\w-]+)(?:\.[\da-f]+)?\.png$/i)?.[1];

  return (
    <>
      <a
        ref={anchor => {
          trigger.current = anchor;
          if (group) group.slides.current[group.position] = anchor ? { anchor, src: url, alt } : null;
        }}
        id={example ? `example-${example}` : undefined}
        className="guide-preview"
        style={asset.width ? { "--preview-width": displayWidth(url, asset.width) + "px" } : undefined}
        href={url}
        aria-haspopup="dialog"
        aria-label={`Enlarge image. ${alt}`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (group) group.open(group.position);
          else setOpen(true);
        }}
      >
        <Image {...props} src={src} alt={alt} unoptimized />
        <span aria-hidden="true"><FiZoomIn /></span>
      </a>
      {open && createPortal(
        <PreviewDialog anchorId={trigger.current?.id} src={url} alt={alt} onClose={close} />,
        document.body
      )}
    </>
  );
}
