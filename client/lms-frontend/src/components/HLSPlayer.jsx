import Hls from "hls.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiLock, FiShield } from "react-icons/fi";

const WATERMARK_POSITIONS = [
  "top-4 left-4",
  "top-4 right-4",
  "bottom-14 left-4",
  "bottom-14 right-4",
  "top-1/2 left-1/3",
];

const HLSPlayer = ({
  streamUrl,
  fallbackUrl,
  streamType = "mp4",
  subtitlesVtt = "",
  watermarkIdentity = "",
  initialTimestamp = 0,
  seekToRequest = null,
  onTimeUpdate,
  onRewind,
  onPauseOrEnd,
}) => {
  const videoRef = useRef(null);
  const lastTimeRef = useRef(0);
  const [wmIndex, setWmIndex] = useState(0);
  const [levels, setLevels] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const hlsInstanceRef = useRef(null);

  // Move watermark periodically to deter screen recording
  useEffect(() => {
    const timer = setInterval(() => {
      setWmIndex((prev) => (prev + 1) % WATERMARK_POSITIONS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Create Blob URL for WebVTT subtitles
  const subtitleBlobUrl = useMemo(() => {
    if (!subtitlesVtt) return "";
    const blob = new Blob([subtitlesVtt], { type: "text/vtt" });
    return URL.createObjectURL(blob);
  }, [subtitlesVtt]);

  useEffect(() => {
    return () => {
      if (subtitleBlobUrl) URL.revokeObjectURL(subtitleBlobUrl);
    };
  }, [subtitleBlobUrl]);

  // Attach HLS or fallback MP4 stream
  useEffect(() => {
    const video = videoRef.current;
    if (!video || (!streamUrl && !fallbackUrl)) return;

    if (hlsInstanceRef.current) {
      hlsInstanceRef.current.destroy();
      hlsInstanceRef.current = null;
    }
    setLevels([]);
    setCurrentLevel(-1);

    const isHls =
      streamType === "hls" || (streamUrl && streamUrl.includes(".m3u8"));

    if (isHls && Hls.isSupported() && streamUrl) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hlsInstanceRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        setLevels(data.levels || []);
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal && fallbackUrl) {
          hls.destroy();
          video.src = fallbackUrl;
        }
      });

      return () => {
        hls.destroy();
      };
    } else if (isHls && video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = streamUrl;
    } else {
      video.src = streamUrl || fallbackUrl;
    }
  }, [streamUrl, fallbackUrl, streamType]);

  // Seek when parent requests jump to timestamp (chapters / Q&A)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || seekToRequest === null || seekToRequest === undefined) return;
    const target = typeof seekToRequest === "object" ? seekToRequest.seconds : seekToRequest;
    if (typeof target === "number" && !Number.isNaN(target)) {
      video.currentTime = Math.max(0, target);
      video.play().catch(() => {});
    }
  }, [seekToRequest]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    if (initialTimestamp > 2 && initialTimestamp < (video.duration || Infinity)) {
      video.currentTime = initialTimestamp;
      lastTimeRef.current = initialTimestamp;
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const current = video.currentTime || 0;
    const duration = video.duration || 0;

    if (lastTimeRef.current - current > 5) {
      onRewind?.(current);
    }
    lastTimeRef.current = current;
    onTimeUpdate?.(current, duration);
  };

  const handleQualityChange = (levelIdx) => {
    setCurrentLevel(levelIdx);
    if (hlsInstanceRef.current) {
      hlsInstanceRef.current.currentLevel = levelIdx;
    }
  };

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative overflow-hidden rounded-2xl bg-black border border-white/[0.08] shadow-2xl select-none"
    >
      <video
        ref={videoRef}
        className="aspect-video w-full bg-black"
        controls
        playsInline
        disablePictureInPicture
        controlsList="nodownload"
        crossOrigin="anonymous"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onPause={() => onPauseOrEnd?.(videoRef.current?.currentTime || 0)}
        onEnded={() => onPauseOrEnd?.(videoRef.current?.currentTime || 0, true)}
      >
        {subtitleBlobUrl && (
          <track
            kind="subtitles"
            src={subtitleBlobUrl}
            srcLang="en"
            label="English (AI)"
            default
          />
        )}
      </video>

      {/* Dynamic Anti-Piracy Watermark */}
      {watermarkIdentity && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute ${WATERMARK_POSITIONS[wmIndex]} z-20 rounded-md bg-zinc-950/35 px-2.5 py-1 font-mono text-[11px] font-medium text-white/40 backdrop-blur-[1px] transition-all duration-700`}
        >
          {watermarkIdentity}
        </div>
      )}

      {/* Security & Quality Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-950/90 px-4 py-2 text-[11px] text-zinc-400 border-t border-white/[0.08]/80">
        <div className="flex items-center gap-2">
          <FiShield className="h-3.5 w-3.5 text-emerald-400" />
          <span>
            {streamType === "hls"
              ? "Adaptive HLS Stream • Signed URL"
              : "Signed Stream • Download Protected"}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-zinc-500">
            <FiLock className="h-3 w-3" /> Watermark Active
          </span>
        </div>

        {levels.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span>Quality:</span>
            <select
              value={currentLevel}
              onChange={(e) => handleQualityChange(Number(e.target.value))}
              className="rounded bg-zinc-900 border border-white/[0.12] px-2 py-0.5 text-[11px] text-zinc-200 focus:outline-none"
            >
              <option value={-1}>Auto</option>
              {levels.map((lvl, idx) => (
                <option key={idx} value={idx}>
                  {lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default HLSPlayer;
