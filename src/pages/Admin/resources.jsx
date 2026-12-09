import { LuCircleHelp, LuFileText, LuMail, LuUserCheck, LuUserPlus, LuUsers, LuUserX, LuVideo } from "react-icons/lu";
import { articleSchema, faqSchema, userSchema, videoSchema } from "../../validations/adminSchemas";
import { youtubeUrl } from "../../utils/youtube";
import { Badge } from "./AdminParts";

export const statusLabels = { published: ["منشور", "green"], draft: ["مسودة", "orange"] };
export const messageStatuses = { new: ["جديدة", "orange"], read: ["مقروءة", "blue"], replied: ["تم الرد", "green"] };
export const userStatuses = { active: ["نشط", "green"], suspended: ["معلّق", "orange"] };
export const libraryLabels = { videos: "التوعية", addiction: "الإدمان" };

const formatDate = (row) =>
  row.createdAt ? new Date(row.createdAt).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }) : "—";

const badgeColumn = (key, labels) => ({
  key,
  width: "110px",
  render: (row) => {
    const [label, tone] = labels[row[key]] ?? ["—", "blue"];
    return <Badge tone={tone}>{label}</Badge>;
  },
});

const publishColumn = { label: "الحالة", ...badgeColumn("status", statusLabels) };
const dateColumn = { key: "createdAt", label: "التاريخ", width: "150px", render: formatDate };

const toOptions = (labels) => Object.entries(labels).map(([value, [label]]) => [value, label]);
const statusFilter = { key: "status", label: "الحالة", options: toOptions(statusLabels) };

const articleToForm = (item) => ({
  ...item,
  content: item.content.map(({ heading, paragraphs }) => ({ heading, text: paragraphs.join("\n\n") })),
});

const articleToPayload = (values) => ({
  ...values,
  content: values.content.map(({ heading, text }) => ({ heading, paragraphs: text.split(/\n{2,}/).map((p) => p.trim()) })),
});

const identity = (value) => value;

const countBy = (items, status) => items.filter((item) => item.status === status).length;
const isThisMonth = ({ createdAt }) => {
  const now = new Date();
  const date = new Date(createdAt);
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
};
const share = (status) => (items) => `${items.length ? ((countBy(items, status) / items.length) * 100).toFixed(1) : 0}% من الإجمالي`;

export const resources = {
  articles: {
    path: "articles",
    title: "المقالات",
    singular: "مقال",
    icon: LuFileText,
    subtitle: "إدارة المقالات: إنشاء، تعديل، نشر وحذف",
    statNote: (stat) => `${stat.drafts} مسودات`,
    searchKeys: ["title", "category"],
    filters: [statusFilter, { key: "category", label: "التصنيف", all: "كل التصنيفات" }],
    publishable: true,
    publishLabel: "نشر المقال",
    columns: [
      { key: "title", label: "العنوان", bold: true },
      { key: "category", label: "التصنيف", width: "150px" },
      publishColumn,
      dateColumn,
    ],
    fields: [
      { name: "title", label: "عنوان المقال" },
      { name: "description", label: "وصف قصير", type: "textarea", rows: 3 },
      { name: "category", label: "التصنيف" },
      { name: "content", label: "أقسام المقال", type: "sections" },
      { name: "readTime", label: "وقت القراءة (دقائق)", type: "number", aside: "النشر" },
      { name: "image", label: "صورة الغلاف", type: "image", aside: "صورة الغلاف" },
    ],
    defaults: { title: "", description: "", category: "", readTime: 4, image: "", status: "draft", content: [{ heading: "", paragraphs: [""] }] },
    schema: articleSchema,
    toForm: articleToForm,
    toPayload: articleToPayload,
  },
  videos: {
    path: "videos",
    title: "الفيديوهات",
    singular: "فيديو",
    icon: LuVideo,
    subtitle: "إدارة مكتبة الفيديوهات: إضافة، تعديل ونشر",
    statNote: (stat) => `\u200E+${stat.thisMonth} هذا الشهر`,
    preview: true,
    searchKeys: ["title", "source", "topic"],
    filters: [statusFilter, { key: "library", label: "المكتبة", options: Object.entries(libraryLabels) }],
    publishable: true,
    publishLabel: "نشر الفيديو",
    view: "grid",
    pageSize: 6,
    columns: [],
    fields: [
      { name: "title", label: "عنوان الفيديو" },
      { name: "source", label: "المصدر" },
      { name: "videoId", label: "رابط YouTube", ltr: true },
      { name: "topic", label: "الموضوع" },
      { name: "description", label: "وصف قصير", type: "textarea", rows: 3 },
      { name: "details", label: "التفاصيل", type: "textarea", rows: 6 },
      { name: "library", label: "المكتبة", type: "select", options: Object.entries(libraryLabels), aside: "المعاينة" },
    ],
    defaults: { title: "", source: "", topic: "", description: "", details: "", videoId: "", library: "videos", status: "draft" },
    schema: videoSchema,
    toForm: (item) => (item.videoId ? { ...item, videoId: youtubeUrl(item.videoId) } : item),
    toPayload: identity,
  },
  users: {
    path: "users",
    title: "المستخدمون",
    singular: "مستخدم",
    icon: LuUsers,
    subtitle: "إدارة حسابات المستخدمين وصلاحياتهم",
    statNote: (stat) => `\u200E+${stat.thisMonth} هذا الشهر`,
    searchKeys: ["firstName", "lastName", "email"],
    noCreate: true,
    dateRange: true,
    filters: [{ key: "status", label: "الحالة", all: "كل الحالات", options: toOptions(userStatuses) }],
    summary: [
      { label: "إجمالي المستخدمين", icon: LuUsers, value: (items) => items.length },
      { label: "الحسابات النشطة", icon: LuUserCheck, value: (items) => countBy(items, "active"), note: share("active") },
      { label: "الحسابات المعلّقة", icon: LuUserX, value: (items) => countBy(items, "suspended") },
      { label: "جدد هذا الشهر", icon: LuUserPlus, value: (items) => items.filter(isThisMonth).length },
    ],
    columns: [
      { key: "name", label: "المستخدم", bold: true, render: (row) => `${row.firstName} ${row.lastName}` },
      { key: "email", label: "البريد الإلكتروني", width: "240px" },
      { label: "الدور", ...badgeColumn("role", { admin: ["مدير", "green"], user: ["مستخدم", "blue"] }) },
      { label: "الحالة", ...badgeColumn("status", userStatuses) },
      dateColumn,
    ],
    fields: [
      {
        name: "role",
        label: "الدور",
        type: "select",
        options: [
          ["user", "مستخدم"],
          ["admin", "مدير"],
        ],
      },
    ],
    schema: userSchema,
    toForm: identity,
    toPayload: identity,
  },
  messages: {
    path: "messages",
    title: "رسائل التواصل",
    singular: "رسالة",
    icon: LuMail,
    subtitle: "الرسائل الواردة من صفحة تواصل معنا",
    statNote: (stat) => `${stat.pending} بانتظار الرد`,
    searchKeys: ["name", "email", "subject", "message"],
    filters: [{ key: "status", label: "الحالة", options: toOptions(messageStatuses) }],
    bulk: { label: "تعليم الكل كمقروء", url: "/admin/messages/read-all", apply: (item) => (item.status === "new" ? { ...item, status: "read" } : item) },
    detail: {
      title: "subject",
      fields: [
        ["name", "المرسل"],
        ["email", "البريد الإلكتروني"],
        ["message", "الرسالة"],
      ],
    },
    columns: [
      { key: "name", label: "المرسل", width: "180px", bold: true },
      { key: "subject", label: "الموضوع" },
      dateColumn,
      { label: "الحالة", ...badgeColumn("status", messageStatuses) },
    ],
  },
  faq: {
    path: "faq",
    title: "الأسئلة الشائعة",
    singular: "سؤال",
    icon: LuCircleHelp,
    subtitle: "إدارة الأسئلة والأجوبة في صفحة المساعدة",
    searchKeys: ["q", "a"],
    columns: [{ key: "q", label: "السؤال", bold: true }],
    fields: [
      { name: "q", label: "السؤال" },
      { name: "a", label: "الإجابة", type: "textarea", rows: 5 },
    ],
    defaults: { q: "", a: "" },
    schema: faqSchema,
    toForm: identity,
    toPayload: identity,
  },
};

export const resourceList = Object.values(resources);
