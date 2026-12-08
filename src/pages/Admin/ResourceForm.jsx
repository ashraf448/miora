import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageLoader from "../../common/PageLoader";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { FormCard, FormField } from "./AdminFields";
import { fetchYoutubeInfo, isYoutubeId, youtubeId, youtubeThumb } from "../../utils/youtube";
import { Badge, PageHeader, VideoPreview } from "./AdminParts";
import { buttonClass } from "./adminStyles";
import { statusLabels } from "./resources";
import { saveResource, useResourceItem } from "./useResource";

function FormBody({ config, item, id }) {
  const navigate = useNavigate();
  const listPath = `/admin/${config.path}`;
  const {
    register,
    control,
    getValues,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(config.schema), mode: "onTouched", defaultValues: config.toForm(item ?? config.defaults) });
  const [status, videoId] = useWatch({ control, name: ["status", "videoId"] });
  const [lookup, setLookup] = useState({});
  const vid = config.preview && videoId ? youtubeId(videoId) : "";
  const lookupState = !isYoutubeId(vid) ? "" : lookup.id === vid ? lookup.state : "loading";

  // أول ما الرابط يبقى صحيح نسحب العنوان والقناة، ومن غير ما نكتب فوق حاجة المشرف كتبها.
  useEffect(() => {
    if (!isYoutubeId(vid)) return;
    const controller = new AbortController();
    fetchYoutubeInfo(vid, controller.signal)
      .then((info) => {
        for (const key of ["title", "source"]) {
          if (!getValues(key)?.trim()) setValue(key, info[key], { shouldDirty: true, shouldValidate: true });
        }
        setLookup({ id: vid, state: "done" });
      })
      .catch((e) => e.name !== "AbortError" && setLookup({ id: vid, state: "failed" }));
    return () => controller.abort();
  }, [vid, getValues, setValue]);

  const submitAs = (forced) => handleSubmit(async (values) => {
    if (await saveResource(config.path, id, config.toPayload(forced ? { ...values, status: forced } : values))) navigate(listPath);
  });

  const main = config.fields.filter((f) => !f.aside);
  const asideTitles = [...new Set(config.fields.filter((f) => f.aside).map((f) => f.aside))];
  const fieldProps = { register, control, errors };
  const [statusLabel, statusTone] = statusLabels[status] ?? [];
  const submitButton = (label, forced, className) => (
    <button type="button" disabled={isSubmitting} onClick={submitAs(forced)} className={className}>
      {label}
    </button>
  );

  return (
    <form onSubmit={submitAs()} noValidate>
      <PageHeader title={id ? `تعديل ${config.singular}` : `${config.singular} جديد`} subtitle={config.subtitle}>
        <Link to={listPath} className={buttonClass.secondary}>
          إلغاء
        </Link>
        {config.publishable ? (
          <>
            {submitButton("حفظ كمسودة", "draft", buttonClass.secondary)}
            {submitButton(config.publishLabel, "published", buttonClass.primary)}
          </>
        ) : (
          submitButton("حفظ", undefined, buttonClass.primary)
        )}
      </PageHeader>

      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex-1">
          <FormCard>
            {main.map((f) => (
              <FormField key={f.name} field={f} {...fieldProps} />
            ))}
          </FormCard>
        </div>
        {asideTitles.length > 0 && (
          <div className="space-y-4 lg:w-[340px]">
            {asideTitles.map((title, index) => (
              <FormCard key={title} title={title}>
                {index === 0 && config.preview && <VideoPreview key={vid} videoId={isYoutubeId(vid) ? vid : ""} thumb={isYoutubeId(vid) ? youtubeThumb(vid) : ""} title={getValues("title")} />}
                {index === 0 && lookupState && (
                  <p className="text-xs font-bold text-(--color-muted)" role="status">
                    {{ loading: "جاري سحب بيانات الفيديو…", done: "تم سحب العنوان والقناة من YouTube", failed: "تعذّر سحب البيانات، أدخلها يدويًا" }[lookupState]}
                  </p>
                )}
                {index === 0 && config.publishable && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-(--color-muted)">الحالة</span>
                    <Badge tone={statusTone}>{statusLabel}</Badge>
                  </div>
                )}
                {config.fields
                  .filter((f) => f.aside === title)
                  .map((f) => (
                    <FormField key={f.name} field={f} {...fieldProps} />
                  ))}
              </FormCard>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}

export default function ResourceForm() {
  const config = useOutletContext();
  const { id } = useParams();
  const { item, isPending } = useResourceItem(config.path, id);
  useDocumentTitle(`${id ? "تعديل" : "إضافة"} ${config.singular}`);

  if (isPending) return <PageLoader compact />;
  return <FormBody key={`${config.path}/${id}`} config={config} item={item} id={id} />;
}
