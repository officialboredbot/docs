"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiClipboard } from "react-icons/fi";

function MessageScript({ source }) {
  // Keep the original line breaks inside fields and copy the whole script at once.
  return source.split(/(\$v)(?=\{)/).map((part, index) =>
    part === "$v" ? <span className="script-separator" key={index}>{part}</span> : part
  );
}

export function CommandExamples({ lines, script = false }) {
  const [feedback, setFeedback] = useState(null);
  const timer = useRef(null);
  const [ready, setReady] = useState(false);
  const copiedLabel = script ? "Script copied" : "Command copied";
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
    <div className="guide-commands not-prose" role="group" aria-label={script ? "Message script" : "Command examples"}>
      {lines.map((line, index) => (
        <div className="guide-command" data-script={script || undefined} key={index}>
          <pre><code>{script ? <MessageScript source={line} /> : line}</code></pre>
          <button
            type="button"
            disabled={!ready}
            aria-label={script ? "Copy script" : `Copy ${line}`}
            title={script ? "Copy script" : "Copy command"}
            onClick={(event) => copy(event.currentTarget, index)}
          >
            {feedback?.index === index && feedback.copied ? <FiCheck /> : <FiClipboard />}
          </button>
        </div>
      ))}
      <span role="status" className={feedback?.copied ? "sr-only" : "guide-copy-help"}>
        {feedback && (feedback.copied ? copiedLabel : "Select Copy to copy the highlighted command.")}
      </span>
    </div>
  );
}
