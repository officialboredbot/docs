"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiClipboard } from "react-icons/fi";

export function CommandExamples({ lines }) {
  const [feedback, setFeedback] = useState(null);
  const timer = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    return () => clearTimeout(timer.current);
  }, []);

  async function copy(button, index) {
    const code = button.previousElementSibling;
    let copied = false;
    try {
      await navigator.clipboard.writeText(lines[index]);
      copied = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    clearTimeout(timer.current);
    setFeedback({ index, copied });
    timer.current = setTimeout(() => setFeedback(null), 2200);
  }

  return (
    <div className="guide-commands not-prose" role="group" aria-label="Command examples">
      {lines.map((line, index) => (
        <div className="guide-command" key={index}>
          <pre><code>{line}</code></pre>
          <button
            type="button"
            disabled={!ready}
            aria-label={`Copy ${line}`}
            title="Copy command"
            onClick={(event) => copy(event.currentTarget, index)}
          >
            {feedback?.index === index && feedback.copied ? <FiCheck /> : <FiClipboard />}
          </button>
        </div>
      ))}
      <span role="status" className={feedback?.copied ? "sr-only" : "guide-copy-help"}>
        {feedback && (feedback.copied ? "Command copied" : "Select Copy to copy the highlighted command.")}
      </span>
    </div>
  );
}
