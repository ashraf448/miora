import { youtubeThumb } from "../../utils/youtube";
import { Badge, RowActions, VideoThumb } from "./AdminParts";
import { cardClass } from "./adminStyles";
import { libraryLabels, statusLabels } from "./resources";
import { idOf } from "./useResource";

export default function VideoGrid({ rows, editPath, onRemove }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => {
        const [label, tone] = statusLabels[row.status];
        return (
          <article key={idOf(row)} className={`${cardClass} overflow-hidden`}>
            <VideoThumb src={row.image || youtubeThumb(row.videoId)} />
            <div className="space-y-2.5 px-4 py-3.5">
              <h2 className="text-base font-extrabold text-(--color-ink)">{row.title}</h2>
              <p className="text-[13px] text-(--color-muted)">{row.source}</p>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Badge tone={tone}>{label}</Badge>
                  <span className="text-[13px] font-bold text-(--color-primary)">{libraryLabels[row.library]}</span>
                </span>
                <RowActions editTo={`${editPath}/${idOf(row)}`} onRemove={() => onRemove(idOf(row))} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
