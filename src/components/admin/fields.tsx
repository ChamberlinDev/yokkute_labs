"use client";

import { createContext, use, useId, useRef, useState, type ReactNode } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { FormField, NativeSelect, TextArea, TextInput } from "@/components/shared/form-controls";
import { ICONS } from "@/components/shared/icon";
import { cn } from "@/lib/utils";

export const FormErrorsContext = createContext<Record<string, string>>({});
const useError = (name: string) => use(FormErrorsContext)[name];

type Common = { name: string; label: ReactNode; hint?: ReactNode; required?: boolean; className?: string };

export function Text({
  name,
  label,
  hint,
  required,
  className,
  defaultValue,
  ...rest
}: Common & { defaultValue?: string | null; type?: string; placeholder?: string; maxLength?: number; autoComplete?: string }) {
  const error = useError(name);
  return (
    <FormField id={name} label={label} hint={hint} required={required} error={error} className={className}>
      <TextInput id={name} name={name} required={required} defaultValue={defaultValue ?? ""} invalid={!!error} {...rest} />
    </FormField>
  );
}

export function LongText({
  name,
  label,
  hint,
  required,
  className,
  defaultValue,
  rows = 4,
  placeholder,
  maxLength,
}: Common & { defaultValue?: string | null; rows?: number; placeholder?: string; maxLength?: number }) {
  const error = useError(name);
  return (
    <FormField id={name} label={label} hint={hint} required={required} error={error} className={className}>
      <TextArea
        id={name}
        name={name}
        required={required}
        rows={rows}
        className="min-h-0"
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        maxLength={maxLength}
        invalid={!!error}
      />
    </FormField>
  );
}

export function Select({
  name,
  label,
  hint,
  required,
  className,
  defaultValue,
  options,
}: Common & { defaultValue?: string; options: { value: string; label: string }[] }) {
  const error = useError(name);
  return (
    <FormField id={name} label={label} hint={hint} required={required} error={error} className={className}>
      <NativeSelect id={name} name={name} defaultValue={defaultValue} invalid={!!error}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </NativeSelect>
    </FormField>
  );
}

/** Interrupteur envoyé sous forme de case à cocher native (« on » si activé). */
export function Toggle({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string;
  label: ReactNode;
  description?: ReactNode;
  defaultChecked?: boolean;
}) {
  const id = useId();
  const [checked, setChecked] = useState(!!defaultChecked);
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="grid cursor-pointer gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={setChecked} />
      {checked && <input type="hidden" name={name} value="on" />}
    </div>
  );
}

/** Ligne bilingue : même champ en français et en anglais, côte à côte. */
export function Bilingual({ children }: { children: [ReactNode, ReactNode] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="relative">
        <span className="absolute top-0 right-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">FR</span>
        {children[0]}
      </div>
      <div className="relative">
        <span className="absolute top-0 right-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">EN</span>
        {children[1]}
      </div>
    </div>
  );
}

export function ImageField({
  name = "image",
  label,
  current,
  hint = "PNG, JPG, WebP ou SVG — 5 Mo maximum.",
  aspect = "aspect-video",
  contain,
}: {
  name?: string;
  label: ReactNode;
  current?: string | null;
  hint?: ReactNode;
  aspect?: string;
  contain?: boolean;
}) {
  const ownError = useError(name);
  const imageError = useError("image");
  const error = ownError ?? imageError;
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(current ?? null);
  const [removed, setRemoved] = useState(false);
  const [dragging, setDragging] = useState(false);

  const pick = (file?: File | null) => {
    if (!file) return;
    if (input.current && file !== input.current.files?.[0]) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.current.files = dt.files;
    }
    setPreview(URL.createObjectURL(file));
    setRemoved(false);
  };

  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">{label}</span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "group relative overflow-hidden rounded-xl border border-dashed bg-muted/40 transition-colors",
          aspect,
          dragging && "border-brand bg-brand/5",
          error && "border-destructive",
        )}
      >
        {preview && !removed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className={cn("size-full", contain ? "object-contain p-4" : "object-cover")} />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <ImagePlus className="size-6" />
            Glisser une image ou cliquer
          </button>
        )}
        {preview && !removed && (
          <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg bg-background/90 px-2 py-1 text-xs shadow backdrop-blur"
            >
              <Upload className="size-3" /> Remplacer
            </button>
            <button
              type="button"
              onClick={() => {
                setRemoved(true);
                if (input.current) input.current.value = "";
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-background/90 px-2 py-1 text-xs text-destructive shadow backdrop-blur"
            >
              <Trash2 className="size-3" /> Retirer
            </button>
          </div>
        )}
      </div>
      <input
        ref={input}
        type="file"
        name={name}
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {removed && <input type="hidden" name={`${name}Remove`} value="1" />}
      {error ? (
        <p className="text-xs font-medium text-destructive">{error}</p>
      ) : (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export function IconPicker({ name = "icon", defaultValue }: { name?: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue ?? "sparkles");
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium">Icône</legend>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
        {Object.entries(ICONS).map(([key, Icon]) => (
          <label
            key={key}
            title={key}
            className={cn(
              "flex aspect-square cursor-pointer items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring",
              value === key && "border-brand bg-brand/10 text-brand",
            )}
          >
            <input
              type="radio"
              name={name}
              value={key}
              checked={value === key}
              onChange={() => setValue(key)}
              className="sr-only"
            />
            <Icon className="size-4" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <h2 className="font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  );
}
