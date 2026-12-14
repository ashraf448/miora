import { useState } from "react";
import { useFieldArray, useController } from "react-hook-form";
import toast from "react-hot-toast";
import { LuPlus, LuTrash2, LuUpload } from "react-icons/lu";
import { api } from "../../zustand/AuthSlice";
import { Select } from "./AdminParts";
import { cardClass, inputClass } from "./adminStyles";

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // before compression; the server accepts 5MB after it
const MAX_EDGE = 1600;
const WEBP_QUALITY = 0.85;

// Shrink to MAX_EDGE and re-encode as WebP; keep the original if that is not smaller.
async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", WEBP_QUALITY));
  return blob && blob.size < file.size ? blob : file;
}

function Label({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-bold text-(--color-ink)">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error.message}
        </p>
      )}
    </div>
  );
}

function SectionsField({ field, register, control, errors }) {
  const { fields, append, remove } = useFieldArray({ control, name: field.name });
  const error = errors[field.name];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-(--color-ink)">{field.label}</h2>
        <button type="button" onClick={() => append({ heading: "", text: "" })} className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] bg-(--color-primary-soft) px-3 py-2 text-[13px] font-bold text-(--color-primary)">
          <LuPlus />
          إضافة قسم
        </button>
      </div>
      <div className="space-y-4">
        {fields.map((item, index) => (
          <div key={item.id} className="space-y-3 rounded-2xl border border-(--color-border) bg-(--color-background) p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Label id={`${field.name}-${index}-heading`} label="عنوان القسم" error={error?.[index]?.heading}>
                  <input id={`${field.name}-${index}-heading`} className={inputClass(error?.[index]?.heading)} {...register(`${field.name}.${index}.heading`)} />
                </Label>
              </div>
              {fields.length > 1 && (
                <button type="button" aria-label="حذف القسم" onClick={() => remove(index)} className="mb-3 cursor-pointer text-lg text-red-600 transition hover:opacity-70">
                  <LuTrash2 />
                </button>
              )}
            </div>
            <Label id={`${field.name}-${index}-text`} label="الفقرة" error={error?.[index]?.text}>
              <textarea id={`${field.name}-${index}-text`} rows={4} className={inputClass(error?.[index]?.text)} {...register(`${field.name}.${index}.text`)} />
            </Label>
          </div>
        ))}
      </div>
      {error?.message && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error.message}
        </p>
      )}
    </div>
  );
}

function ImageField({ field, control }) {
  const { field: input } = useController({ name: field.name, control });

  const [uploading, setUploading] = useState(false);

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("حجم الصورة أكبر من 15 ميجا.");
      return;
    }
    setUploading(true);
    try {
      const image = await compressImage(file);
      if (image.size > 5 * 1024 * 1024) {
        toast.error("الصورة كبيرة حتى بعد الضغط، اختر صورة أصغر.");
        return;
      }
      const body = new FormData();
      body.append("image", image, image.name || "cover.webp");
      // Content-Type undefined: let the browser set the multipart boundary (the api default is JSON).
      const { data } = await api.post("/admin/upload", body, { headers: { "Content-Type": undefined } });
      input.onChange(data.url);
    } catch (error) {
      toast.error(error.response?.data?.message || "تعذّر رفع الصورة، حاول مرة أخرى.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-(--color-primary) bg-(--color-primary-soft) bg-cover bg-center px-4 py-7 text-center" style={input.value ? { backgroundImage: `url(${input.value})` } : undefined}>
      {uploading && <span className="text-[13px] font-bold text-(--color-primary)">جارٍ رفع الصورة...</span>}
      {!uploading && !input.value && (
        <>
          <LuUpload className="text-3xl text-(--color-primary)" />
          <span className="text-[13px] font-bold text-(--color-primary)">اسحب الصورة هنا أو اضغط للرفع</span>
          <span className="text-xs text-(--color-muted)">PNG أو JPG أو WebP، تُضغط تلقائياً بدون فقد ملحوظ في الجودة</span>
        </>
      )}
      {!uploading && input.value && <span className="h-24" />}
      <input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} onChange={pick} className="sr-only" aria-label={field.label} />
    </label>
  );
}

function SelectField({ field, control, error }) {
  const { field: f } = useController({ name: field.name, control });
  return (
    <Label id={field.name} label={field.label} error={error}>
      <Select error={error} id={field.name} name={field.name} value={f.value} onChange={(e) => f.onChange(e.target.value)}>
        {field.options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </Label>
  );
}

export function FormField({ field, register, control, errors }) {
  if (field.type === "select") return <SelectField field={field} control={control} error={errors[field.name]} />;
  if (field.type === "sections") return <SectionsField field={field} register={register} control={control} errors={errors} />;
  if (field.type === "image") return <ImageField field={field} control={control} />;

  const error = errors[field.name];
  const props = { id: field.name, dir: field.ltr ? "ltr" : undefined };
  const registered = register(field.name, { valueAsNumber: field.type === "number" });

  return (
    <Label id={field.name} label={field.label} error={error}>
      {field.type === "textarea" && <textarea rows={field.rows} className={inputClass(error)} {...props} {...registered} />}
      {field.type !== "textarea" && <input type={field.type ?? "text"} className={inputClass(error)} {...props} {...registered} />}
    </Label>
  );
}

export function FormCard({ title, children }) {
  return (
    <div className={`${cardClass} space-y-4 p-6`}>
      {title && <h2 className="text-base font-extrabold text-(--color-ink)">{title}</h2>}
      {children}
    </div>
  );
}
