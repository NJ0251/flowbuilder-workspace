import { cloneElement, useId, useRef, useState } from "react";
import {
  BORDER_STYLE_OPTIONS,
  FONT_FAMILY_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  OBJECT_FIT_OPTIONS,
  PAGE_WIDTH,
  SHADOW_OPTIONS,
  TEXT_ALIGN_OPTIONS,
  TEXT_TYPES,
  TYPOGRAPHY_TYPES,
} from "../lib/elementStyle";
import { compressImageFile } from "../lib/imageUpload";

const BORDER_WIDTH_CHIPS = [0, 1, 2, 3, 4];

const INPUT =
  "w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none placeholder:text-slate-400 focus:border-blue-600";
const COLOR =
  "h-8 w-full cursor-pointer rounded-md border border-slate-300 bg-white p-1 outline-none focus:border-blue-600";

function Field({ label, children }) {
  const id = useId();
  return (
    <div className="block">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
      {cloneElement(children, { id })}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="space-y-2.5 border-t border-slate-100 pt-3 first:border-t-0 first:pt-0">
      <h3 className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">{title}</h3>
      {children}
    </div>
  );
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

export default function PropertyInspector({
  elements,
  setSiteData,
  selectedElementId,
  activeRoute,
  pageStyle,
  onUpdatePageStyle,
}) {
  const selected = elements.find((el) => el.id === selectedElementId);
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState("");

  const updateFields = (changes) => {
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) => {
          if (el.id !== selectedElementId) return el;
          const next = { ...el };
          for (const [field, value] of Object.entries(changes)) {
            if (value === undefined) delete next[field];
            else next[field] = value;
          }
          return next;
        }),
      },
    }));
  };

  const updateElement = (field, value) => updateFields({ [field]: value });

  const setBorderWidth = (raw) => {
    if (raw === "") return updateElement("borderWidth", undefined);
    const width = Math.max(0, Number(raw));
    if (!Number.isFinite(width)) return;
    const changes = { borderWidth: width };
    if (width > 0 && !selected?.borderColor) changes.borderColor = "#111827";
    updateFields(changes);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError("");
    try {
      const dataUrl = await compressImageFile(file);
      updateElement("imageUrl", dataUrl);
    } catch (err) {
      setUploadError(err.message || "Could not load image file.");
    }
  };

  const updateNumberOrClear = (field, raw, min = 0) => {
    if (raw === "") return updateElement(field, undefined);
    const num = Number(raw);
    if (Number.isFinite(num)) updateElement(field, Math.max(min, num));
  };

  const defaultBg =
    selected?.type === "button"
      ? "#333333"
      : selected?.type === "input"
        ? "#ffffff"
        : selected?.type === "box" || selected?.type === "image"
          ? "#f1f5f9"
          : selected?.type === "divider"
            ? "#cbd5e1"
            : "#ffffff";

  const isTransparent = selected?.backgroundColor === "transparent";
  const colorPickerBg = isTransparent ? "#ffffff" : selected?.backgroundColor || defaultBg;
  const defaultWeight = selected?.type === "heading" ? "700" : "400";
  const defaultAlign = selected?.type === "button" ? "center" : "left";
  const defaultLineHeight = selected?.type === "heading" ? 1.2 : selected?.type === "input" ? 1.2 : 1.5;
  const opacityPercent = Math.round(clamp(Number(selected?.opacity ?? 1), 0, 1) * 100);
  const minHeight = selected?.type === "divider" ? 1 : 10;

  return (
    <section className="min-h-0 flex-1 overflow-y-auto p-3">
      <h2 className="mb-3 text-xs font-semibold text-slate-900">
        {selected ? "Properties" : "Page Settings"}
        {selected && <span className="ml-2 font-normal text-slate-500 capitalize">{selected.type}</span>}
      </h2>

      {!selected ? (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-slate-500">
            Editing <span className="font-mono text-slate-700">{activeRoute}</span>. Select an element to edit its properties.
          </p>
          <Field label="Page background color">
            <input
              type="color"
              value={pageStyle.backgroundColor}
              onChange={(e) => onUpdatePageStyle({ backgroundColor: e.target.value })}
              className={COLOR}
            />
          </Field>
          <Field label="Page height (px)">
            <input
              type="number"
              min="100"
              step="10"
              value={pageStyle.height}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (Number.isFinite(value) && value >= 100) onUpdatePageStyle({ height: value });
              }}
              className={INPUT}
            />
          </Field>
        </div>
      ) : (
        <div className="space-y-3">
          <Section title="Layout">
            <div className="grid grid-cols-2 gap-2">
              <Field label="X (px)">
                <input
                  type="number"
                  min="0"
                  max={PAGE_WIDTH - 20}
                  value={selected.x}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (Number.isFinite(num)) updateElement("x", clamp(num, 0, PAGE_WIDTH - 20));
                  }}
                  className={INPUT}
                />
              </Field>
              <Field label="Y (px)">
                <input
                  type="number"
                  min="0"
                  max={Math.max(pageStyle.height - 20, 0)}
                  value={selected.y}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (Number.isFinite(num)) updateElement("y", clamp(num, 0, Math.max(pageStyle.height - 20, 0)));
                  }}
                  className={INPUT}
                />
              </Field>
              <Field label="Width (px)">
                <input
                  type="number"
                  min="1"
                  placeholder="Auto"
                  value={selected.width ?? ""}
                  onChange={(e) => updateNumberOrClear("width", e.target.value, 1)}
                  className={INPUT}
                />
              </Field>
              <Field label="Height (px)">
                <input
                  type="number"
                  min={minHeight}
                  placeholder="Auto"
                  value={selected.height ?? ""}
                  onChange={(e) => updateNumberOrClear("height", e.target.value, minHeight)}
                  className={INPUT}
                />
              </Field>
            </div>
            {selected.type !== "divider" && (
              <Field label="Padding (px)">
                <input
                  type="number"
                  min="0"
                  placeholder="Default"
                  value={selected.padding ?? ""}
                  onChange={(e) => updateNumberOrClear("padding", e.target.value, 0)}
                  className={INPUT}
                />
              </Field>
            )}
          </Section>

          {TYPOGRAPHY_TYPES.has(selected.type) && (
            <Section title="Typography">
              <Field label="Font family">
                <select
                  value={selected.fontFamily || "sans"}
                  onChange={(e) => updateElement("fontFamily", e.target.value)}
                  className={INPUT}
                >
                  {FONT_FAMILY_OPTIONS.map((font) => (
                    <option key={font.id} value={font.id}>{font.label}</option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Font weight">
                  <select
                    value={String(selected.fontWeight ?? defaultWeight)}
                    onChange={(e) => updateElement("fontWeight", e.target.value)}
                    className={INPUT}
                  >
                    {FONT_WEIGHT_OPTIONS.map((w) => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Font size (px)">
                  <input
                    type="number"
                    min="1"
                    value={selected.fontSize}
                    onChange={(e) => {
                      const num = Number(e.target.value);
                      if (Number.isFinite(num) && num >= 1) updateElement("fontSize", num);
                    }}
                    className={INPUT}
                  />
                </Field>
              </div>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600">Text align</span>
                <div role="group" aria-label="Text align" className="grid grid-cols-3 gap-1">
                  {TEXT_ALIGN_OPTIONS.map((align) => {
                    const active = (selected.textAlign || defaultAlign) === align;
                    return (
                      <button
                        key={align}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateElement("textAlign", align)}
                        className={`cursor-pointer rounded-md border px-2 py-1 text-xs font-medium capitalize ${
                          active
                            ? "border-blue-600 bg-blue-50 text-blue-800"
                            : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {align}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Line height">
                  <input
                    type="number"
                    min="0.5"
                    step="0.1"
                    placeholder={String(defaultLineHeight)}
                    value={selected.lineHeight ?? ""}
                    onChange={(e) => updateNumberOrClear("lineHeight", e.target.value, 0.5)}
                    className={INPUT}
                  />
                </Field>
                <Field label="Letter spacing (px)">
                  <input
                    type="number"
                    step="0.5"
                    placeholder="0"
                    value={selected.letterSpacing ?? ""}
                    onChange={(e) => {
                      if (e.target.value === "") return updateElement("letterSpacing", undefined);
                      const num = Number(e.target.value);
                      if (Number.isFinite(num)) updateElement("letterSpacing", num);
                    }}
                    className={INPUT}
                  />
                </Field>
              </div>
              <Field label="Text color">
                <input
                  type="color"
                  value={selected.color || "#000000"}
                  onChange={(e) => updateElement("color", e.target.value)}
                  className={COLOR}
                />
              </Field>
            </Section>
          )}

          <Section title="Appearance">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="inspector-bg-color" className="text-xs font-medium text-slate-600">
                  Background color
                </label>
                <button
                  type="button"
                  aria-pressed={isTransparent}
                  onClick={() => updateElement("backgroundColor", isTransparent ? undefined : "transparent")}
                  className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                    isTransparent
                      ? "border-blue-600 bg-blue-50 text-blue-800"
                      : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {isTransparent ? "Transparent" : "Clear"}
                </button>
              </div>
              <input
                id="inspector-bg-color"
                type="color"
                value={colorPickerBg}
                onChange={(e) => updateElement("backgroundColor", e.target.value)}
                className={COLOR}
              />
            </div>

            <div>
              <span className="mb-1 block text-xs font-medium text-slate-600">Border width (px)</span>
              <div className="mb-1.5 grid grid-cols-5 gap-1">
                {BORDER_WIDTH_CHIPS.map((w) => {
                  const active = selected.borderWidth === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      aria-label={`Border width ${w}px`}
                      aria-pressed={active}
                      onClick={() => setBorderWidth(String(w))}
                      className={`cursor-pointer rounded border py-1 text-[11px] font-medium ${
                        active
                          ? "border-blue-600 bg-blue-50 text-blue-800"
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Border width (px)">
                  <input
                    type="number"
                    min="0"
                    placeholder="Default"
                    value={selected.borderWidth ?? ""}
                    onChange={(e) => setBorderWidth(e.target.value)}
                    className={INPUT}
                  />
                </Field>
                <Field label="Border style">
                  <select
                    value={selected.borderStyle || "solid"}
                    onChange={(e) => updateElement("borderStyle", e.target.value)}
                    className={INPUT}
                  >
                    {BORDER_STYLE_OPTIONS.map((style) => (
                      <option key={style} value={style} className="capitalize">{style}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>

            <Field label="Border color">
              <input
                type="color"
                value={selected.borderColor || "#111827"}
                onChange={(e) => updateElement("borderColor", e.target.value)}
                className={COLOR}
              />
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Border radius (px)">
                <input
                  type="number"
                  min="0"
                  placeholder="Default"
                  value={selected.borderRadius ?? ""}
                  onChange={(e) => updateNumberOrClear("borderRadius", e.target.value, 0)}
                  className={INPUT}
                />
              </Field>
              <Field label="Shadow">
                <select
                  value={selected.boxShadow || "none"}
                  onChange={(e) => updateElement("boxShadow", e.target.value === "none" ? undefined : e.target.value)}
                  className={INPUT}
                >
                  {SHADOW_OPTIONS.map((shadow) => (
                    <option key={shadow.id} value={shadow.id}>{shadow.label}</option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label={`Opacity (${opacityPercent}%)`}>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                aria-label="Opacity"
                value={opacityPercent}
                onChange={(e) => {
                  const value = Number(e.target.value) / 100;
                  updateElement("opacity", value >= 1 ? undefined : Number(value.toFixed(2)));
                }}
                className="w-full cursor-pointer accent-blue-700"
              />
            </Field>
          </Section>

          {selected.type !== "divider" && (
            <Section title={selected.type === "image" ? "Media & Link" : "Content & Link"}>
              {TEXT_TYPES.has(selected.type) && (
                <Field label="Text">
                  <input
                    type="text"
                    value={selected.content}
                    onChange={(e) => updateElement("content", e.target.value)}
                    className={INPUT}
                  />
                </Field>
              )}

              {selected.type === "input" && (
                <Field label="Placeholder">
                  <input
                    type="text"
                    value={selected.placeholder || ""}
                    onChange={(e) => updateElement("placeholder", e.target.value)}
                    className={INPUT}
                  />
                </Field>
              )}

              {selected.type === "image" && (
                <>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      aria-label="Upload image from computer"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <i aria-hidden="true" className="fa-solid fa-upload text-[10px]"></i>
                      Upload from Computer
                    </button>
                    {uploadError && (
                      <p role="alert" className="mt-1 text-xs text-red-700">{uploadError}</p>
                    )}
                  </div>
                  <Field label="Image URL">
                    <input
                      type="text"
                      placeholder="https://… or Google Drive link"
                      value={selected.imageUrl || ""}
                      onChange={(e) => updateElement("imageUrl", e.target.value)}
                      className={INPUT}
                    />
                  </Field>
                  <Field label="Alt text">
                    <input
                      type="text"
                      placeholder="Describe the image"
                      value={selected.altText || ""}
                      onChange={(e) => updateElement("altText", e.target.value)}
                      className={INPUT}
                    />
                  </Field>
                  <Field label="Object fit">
                    <select
                      value={selected.objectFit || "cover"}
                      onChange={(e) => updateElement("objectFit", e.target.value)}
                      className={INPUT}
                    >
                      {OBJECT_FIT_OPTIONS.map((fit) => (
                        <option key={fit} value={fit} className="capitalize">{fit}</option>
                      ))}
                    </select>
                  </Field>
                </>
              )}

              {selected.type !== "input" && (
                <Field label="Link">
                  <input
                    type="text"
                    placeholder="/about or https://…"
                    value={selected.linkUrl || ""}
                    onChange={(e) => updateElement("linkUrl", e.target.value)}
                    className={INPUT}
                  />
                </Field>
              )}
            </Section>
          )}
        </div>
      )}
    </section>
  );
}
