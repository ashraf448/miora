const ID_PATTERN = /^[\w-]{11}$/;

export const youtubeId = (value) => value.trim().match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1] ?? value.trim();
export const isYoutubeId = (value) => ID_PATTERN.test(value);
export const youtubeUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
