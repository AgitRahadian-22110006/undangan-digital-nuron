import { useEffect, useRef, useState } from "react";
import { Mic, RotateCcw, Square, Trash2 } from "lucide-react";

const MAX = 60; // detik
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function VoiceNote({ value, onChange, disabled, onRecording, onPlay, onStop }) {
  const [open, setOpen] = useState(false); // panel siap rekam
  const [opening, setOpening] = useState(false); // menunggu izin mikrofon
  const [rec, setRec] = useState(null);
  const [sec, setSec] = useState(0);
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const player = useRef(null);
  const recorder = useRef(null);
  const alive = useRef(true);

  // pindah layar saat merekam: matikan mikrofon
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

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
    setOpening(true);
    setErr("");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) return stream.getTracks().forEach((t) => t.stop());
      // mp4 didahulukan karena bisa diputar di iPhone maupun Android
      const type = ["audio/mp4", "audio/webm", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t));
      const r = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 48000 });
      const parts = [];
      recorder.current = r;
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        onRecording(false);
        if (!alive.current) return;
        onChange(new Blob(parts, { type: (r.mimeType || type).split(";")[0] }));
        setRec(null);
        setOpen(false);
      };
      onRecording(true);
      r.start();
      setRec(r);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      onRecording(false);
      setErr("Mikrofon tidak bisa dibuka. Izinkan mikrofon di Chrome atau Safari, atau kirim tanpa voice note.");
    }
    setOpening(false);
  };

  // hapus rekaman; again = true langsung kembali ke panel siap rekam
  const remove = (again) => {
    player.current?.pause();
    onChange(null);
    setOpen(again);
  };

  const small = "btn-line w-full px-3! disabled:opacity-60";

  return (
    <div className="space-y-3 rounded-2xl border border-gold/30 bg-white/5 p-4 text-center">
      {rec ? (
        <>
          <p className="flex items-center justify-center gap-2 text-sm text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />Sedang merekam
          </p>
          <p className="font-serif text-4xl tabular-nums text-gold-lt">{clock(sec)}</p>
          <p className="text-xs text-white/60">Maksimal {clock(MAX)}</p>
          <button type="button" onClick={() => rec.stop()} className="btn-line w-full bg-gold! text-ink!">
            <Square size={14} />Selesai merekam
          </button>
        </>
      ) : url ? (
        <>
          <p className="text-xs text-white/70">Dengarkan dulu sebelum mengirim</p>
          <audio ref={player} data-voice controls src={url} onPlay={onPlay} onPause={onStop} className="h-11 w-full" />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={disabled} onClick={() => remove(true)} className={small}><RotateCcw size={14} />Ulangi</button>
            <button type="button" disabled={disabled} onClick={() => remove(false)} className={small}><Trash2 size={14} />Hapus</button>
          </div>
        </>
      ) : open ? (
        <>
          <p className="text-sm leading-6 text-white/75">Tekan tombol di bawah jika sudah siap bicara. Jika diminta, izinkan mikrofon.</p>
          <button type="button" disabled={disabled || opening} onClick={start} className={small}>
            <Mic size={15} />{opening ? "Membuka mikrofon..." : "Mulai merekam"}
          </button>
          <button type="button" disabled={opening} onClick={() => { setOpen(false); setErr(""); }} className="min-h-11 px-4 text-sm text-white/70 underline underline-offset-4">Batal</button>
        </>
      ) : (
        <>
          <button type="button" disabled={disabled} onClick={() => setOpen(true)} className={small}>
            <Mic size={15} />Tambah voice note
          </button>
          <p className="text-xs text-white/60">Boleh dilewati</p>
        </>
      )}
      {err && <p className="text-xs text-red-300">{err}</p>}
    </div>
  );
}