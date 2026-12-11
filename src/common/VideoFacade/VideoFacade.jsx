import { useState } from "react";
import { preconnect } from "react-dom";
import { FaPlay } from "react-icons/fa6";

const EMBED_ORIGIN = "https://www.youtube-nocookie.com";
const CARD =
  "relative block aspect-video w-full overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--color-sidebar),var(--color-primary))] shadow-(--shadow-lift)";

export default function VideoFacade({ videoId, title, badge, hint, cover, poster, light = false, autoPlay = false }) {
  const [playing, setPlaying] = useState(autoPlay);

  if (playing && videoId) {
    return (
      <div data-nav-dark className={CARD}>
        <iframe
          src={`${EMBED_ORIGIN}/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  const pale = light || poster;
  const warmUp = () => preconnect(EMBED_ORIGIN);

  const content = (
    <>
      <span aria-hidden="true" className="absolute -bottom-35 -inset-s-20 h-80 w-80 rounded-full bg-white/6" />
      <span aria-hidden="true" className="absolute -top-22.5 -inset-e-15 h-60 w-60 rounded-full bg-white/6" />
      {poster && <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
      {cover}
      <span className={`absolute inset-s-5 top-5 rounded-full border px-3.5 py-1.5 text-[13px] backdrop-blur-[6px] ${pale ? "border-transparent bg-(--color-primary) text-white" : "border-white/20 bg-white/14 text-white"}`}>
        {badge}
      </span>
      <span className={`absolute grid place-items-center rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-transform duration-250 group-hover:scale-[1.08] ${pale ? "inset-e-3 bottom-3 h-10 w-10 bg-(--color-primary) text-sm text-white sm:inset-e-7 sm:bottom-6 sm:h-16 sm:w-16 sm:text-xl" : "inset-0 m-auto h-17 w-17 bg-white text-[26px] text-(--color-primary) sm:h-23 sm:w-23 sm:text-[34px]"}`}>
        <FaPlay className="translate-x-0.5" aria-hidden="true" />
      </span>
      <span className={`absolute bottom-3 inset-x-3 text-start sm:inset-x-7 sm:bottom-6 ${pale ? "text-(--color-primary)" : "text-white"}`}>
        <b className={`block font-bold sm:text-[22px] ${pale ? "text-xs" : "text-base"}`}>{title}</b>
        <span className={`opacity-80 sm:text-sm ${pale ? "text-[10px]" : "text-sm"}`}>{hint}</span>
      </span>
    </>
  );

  if (!videoId)
    return (
      <div data-nav-dark className={`group ${CARD}`}>
        {content}
      </div>
    );

  return (
    <button
      type="button"
      data-nav-dark
      onClick={() => setPlaying(true)}
      onPointerEnter={warmUp}
      onFocus={warmUp}
      aria-label={`تشغيل: ${title}`}
      className={`group cursor-pointer ${CARD}`}
    >
      {content}
    </button>
  );
}
