import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";

const MAX = 60; // detik

export default function VoiceNote({ value, onChange, disabled, onRecording, onPlay, onStop }) {
  const [rec, setRec] = useState(null);
  const [sec, setSec] = useState(0);
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const opening = useRef(false);

  useEffect(() => {
    if (!value) return setUrl("");
    const u = URL.createObjectURL(value);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [value]);

  useEffect(() => {
    if (!rec) return;
    setSec(0);
    const count = setInterval(() => setSec((s) => s + 1), 1000);
    const limit = setTimeout(() => rec.state === "recording" && rec.stop(), MAX * 1000);
    return () => { clearInterval(count); clearTimeout(limit); };
  }, [rec]);

  const start = async () => {
    if (opening.current) return;
    opening.current = true;
    setErr("");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // mp4 didahulukan karena bisa diputar di iPhone maupun Android
      const type = ["audio/mp4", "audio/webm", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t));
      const r = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 48000 });
      const parts = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        onChange(new Blob(parts, { type: (r.mimeType || type).split(";")[0] }));
        setRec(null);
        onRecording(false);
      };
      onRecording(true);
      r.start();
      setRec(r);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      onRecording(false);
      setErr("Mikrofon tidak bisa dibuka. Buka lewat Chrome atau Safari, atau kirim tanpa voice note.");
    }
    opening.current = false;
  };

  return (
    <div className="rounded-2xl border border-gold/30 bg-white/5 p-3 text-center">
      {url ? (
        <div className="flex items-center gap-2">
          <audio data-voice controls src={url} onPlay={onPlay} onPause={onStop} className="h-11 min-w-0 flex-1" />
          <button type="button" aria-label="Hapus rekaman" disabled={disabled} onClick={(e) => { e.currentTarget.previousSibling.pause(); onChange(null); }} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
            <Trash2 size={16} />
          </button>
        </div>
      ) : (
        <button type="button" disabled={disabled} onClick={rec ? () => rec.stop() : start} className="btn-line w-full">
          {rec ? <><Square size={14} />Selesai ({sec}/{MAX} dtk)</> : <><Mic size={15} />Rekam voice note</>}
        </button>
      )}
      <p className="mt-2 text-xs text-white/60">{err || (url ? "Voice note siap dikirim" : "Boleh dilewati. Maksimal 60 detik.")}</p>
    </div>
  );
}