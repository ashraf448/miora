import { z } from "zod";
import { isYoutubeId, youtubeId } from "../utils/youtube";

const required = (label, min = 2) => z.string().trim().min(min, { message: `${label} مطلوب` });
const status = z.enum(["draft", "published"]);

export const articleSchema = z.object({
  title: required("العنوان", 3),
  description: required("الوصف", 10),
  category: required("التصنيف"),
  readTime: z.number({ message: "وقت القراءة مطلوب" }).int().min(1, { message: "وقت القراءة دقيقة على الأقل" }),
  image: z.string().trim(),
  status,
  content: z
    .array(z.object({ heading: required("عنوان القسم"), text: required("الفقرة", 10) }))
    .min(1, { message: "أضف قسمًا واحدًا على الأقل" }),
});

export const videoSchema = z.object({
  title: required("العنوان", 3),
  source: required("المصدر"),
  videoId: required("رابط YouTube")
    .transform(youtubeId)
    .refine(isYoutubeId, { message: "رابط YouTube غير صالح" }),
  library: z.enum(["videos", "addiction"]),
  topic: required("الموضوع"),
  description: required("الوصف", 10),
  details: required("التفاصيل", 10),
  status,
});

export const faqSchema = z.object({
  q: required("السؤال", 5),
  a: required("الإجابة", 10),
});

export const userSchema = z.object({
  role: z.enum(["user", "admin"]),
});
