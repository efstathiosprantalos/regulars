"use client";

import { useEffect, useRef, useState } from "react";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function getRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => SpeechRecognitionLike) | null;
}

/**
 * The prompt box from Main and Home. The arrow submits the surrounding form.
 * The mic uses the Web Speech API and is hidden where it isn't supported.
 */
export function PromptBox({
  label,
  placeholder,
  value,
  onChange,
  inputFontSize,
  paddingLeft,
  maxWidth,
  marginTop,
  submitting,
  name = "ask",
  submitLabel = "Find people",
  voiceLabel = "Say it out loud",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  inputFontSize: 16 | 17;
  paddingLeft: 24 | 28;
  maxWidth?: number;
  marginTop: 8 | 28;
  submitting?: boolean;
  name?: string;
  submitLabel?: string;
  voiceLabel?: string;
}) {
  const [voiceOk, setVoiceOk] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    // Feature detection has to run after mount so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVoiceOk(!!getRecognition());
  }, []);

  function toggleVoice() {
    const Rec = getRecognition();
    if (!Rec) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new Rec();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      onChange(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  return (
    <div
      style={{
        marginTop,
        width: maxWidth ? "100%" : undefined,
        maxWidth,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: `8px 8px 8px ${paddingLeft}px`,
        borderRadius: 40,
        background: "#FBF8F1",
        textAlign: "left",
      }}
    >
      <div style={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: 2, padding: "6px 0" }}>
        <label htmlFor={name} style={{ fontSize: 12, fontWeight: 700, color: "#1A2A1F" }}>
          {label}
        </label>
        <input
          id={name}
          name={name}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          maxLength={280}
          style={{
            width: "100%",
            minWidth: 0,
            border: 0,
            padding: 0,
            background: "transparent",
            font: "inherit",
            fontSize: inputFontSize,
            color: "#1A2A1F",
            outlineOffset: 4,
          }}
        />
      </div>
      {voiceOk && (
        <button
          type="button"
          aria-label={listening ? "Stop listening" : voiceLabel}
          aria-pressed={listening}
          onClick={toggleVoice}
          style={{
            flex: "0 0 auto",
            width: 48,
            height: 48,
            border: 0,
            borderRadius: 999,
            background: listening ? "#E8B04B" : "#EDE6D6",
            color: "#1A2A1F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
      )}
      <button
        type="submit"
        aria-label={submitLabel}
        disabled={submitting}
        style={{
          flex: "0 0 auto",
          width: 52,
          height: 52,
          border: 0,
          borderRadius: 999,
          background: "#E8B04B",
          color: "#1A2A1F",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </div>
  );
}

/** Forest suggestion chip that fills the prompt box. */
export function SuggestionChip({ label, onPick }: { label: string; onPick: () => void }) {
  return (
    <button
      type="button"
      className="chip"
      onClick={onPick}
      style={{
        height: 44,
        padding: "0 18px",
        border: 0,
        borderRadius: 999,
        background: "#2C5239",
        font: "inherit",
        fontSize: 14,
        fontWeight: 600,
        color: "#F5F0E6",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}
