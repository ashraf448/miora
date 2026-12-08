const ID_PATTERN = /^[\w-]{11}$/;

export const youtubeId = (value) => value.trim().match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1] ?? value.trim();
export const isYoutubeId = (value) => ID_PATTERN.test(value);
export const youtubeUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

// oEmbed بيدّي العنوان والقناة بس. الوصف محتاج YouTube Data API ومفتاح، فمش بنسحبه من المتصفح.
export const fetchYoutubeInfo = async (id, signal) => {
  const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(youtubeUrl(id))}`, { signal });
  if (!res.ok) throw new Error("video not found");
  const { title, author_name: source } = await res.json();
  return { title, source };
};
