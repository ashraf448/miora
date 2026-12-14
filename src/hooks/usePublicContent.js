import { useEffect, useMemo, useState } from "react";
import { api } from "../zustand/AuthSlice";

// One request per path for the whole session; a failed request is not cached, so a reload retries.
const requests = new Map();
const load = (path) => {
  if (!requests.has(path)) {
    requests.set(
      path,
      api.get(path).then(
        (res) => res.data,
        (error) => {
          requests.delete(path);
          throw error;
        }
      )
    );
  }
  return requests.get(path);
};

/** المحتوى العام (articles | videos | faq) من الباك إند */
export default function usePublicContent(name) {
  const [state, setState] = useState({ name: null, items: [], failed: false });

  useEffect(() => {
    let active = true;
    load(`/${name}`)
      .then((items) => active && setState({ name, items, failed: false }))
      .catch(() => active && setState({ name, items: [], failed: true }));
    return () => {
      active = false;
    };
  }, [name]);

  return { items: state.items, failed: state.failed, isPending: state.name !== name };
}

// الصور المحلية للفيديوهات القديمة مسمّاة بالـ videoId؛ لو مش موجودة الكارت بيعرض أيقونة بديلة.
const withThumbnail = (video) => ({ ...video, image: `/images/videos/${video.videoId}.webp` });

/** الفيديوهات مقسّمة حسب المكتبة */
export function useVideoLibraries() {
  const { items, failed, isPending } = usePublicContent("videos");
  const libraries = useMemo(() => {
    const all = items.map(withThumbnail);
    return {
      all,
      videos: all.filter((item) => item.library === "videos"),
      addictionVideos: all.filter((item) => item.library === "addiction"),
    };
  }, [items]);
  return { ...libraries, failed, isPending };
}
