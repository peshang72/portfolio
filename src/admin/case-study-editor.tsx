"use client";

import { useDeferredValue, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import { acceptedHint, checkUpload } from "@/media/upload-rules";
import { CaseStudyBody } from "@/site/case-study-body";
import { finishUpload, placeholderFor, startUpload } from "./body-media";
import { inputBase } from "./form-field";
import { endOfChange, keepCaret } from "./keep-caret";
import { textareaOffsetAt } from "./textarea-offset";
import { uploadFile } from "./upload-file";

const hasFiles = (transfer: DataTransfer) => Array.from(transfer.types).includes("Files");

/**
 * The Case Study's body: Markdown on one side, and on the other a live
 * preview, typeset as Visitors will read it. Images and short videos dropped
 * or pasted into the text upload at once, by the same rules as the cover, and
 * appear where they were dropped.
 */
export function CaseStudyEditor({
  name,
  value,
  onChange,
  onBusyChange,
  error,
}: {
  name: string;
  value: string;
  /** Takes an update, not a value: an upload finishing must not undo what the Owner typed meanwhile. */
  onChange: (update: (body: string) => string) => void;
  /** Tells the form uploads are running, so it is not saved with placeholders in it. */
  onBusyChange: (busy: boolean) => void;
  error?: string;
}) {
  const id = useId();
  const textarea = useRef<HTMLTextAreaElement>(null);
  // The body and the Owner's selection before an upload changed the text, so the caret is put back afterwards.
  const selectionBefore = useRef<{ body: string; start: number; end: number; toEndOfChange: boolean } | null>(null);
  const nextUpload = useRef(1);
  const running = useRef(0);
  const [uploading, setUploading] = useState(0);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  // Typing stays quick in a long body: the preview catches up between keystrokes.
  const preview = useDeferredValue(value);

  /**
   * Changes the body for an upload. The caret goes after the new text when a
   * file was just dropped or pasted, and otherwise stays where the Owner left
   * it, rather than jumping to the end as it would.
   */
  function changeForUpload(update: (body: string) => string, { toEndOfChange = false } = {}) {
    const element = textarea.current;
    // Read from the page, as the Owner's typing may be newer than the last render.
    if (element) {
      selectionBefore.current = { body: element.value, start: element.selectionStart, end: element.selectionEnd, toEndOfChange };
    }
    onChange(update);
  }

  useLayoutEffect(() => {
    const before = selectionBefore.current;
    selectionBefore.current = null;
    const element = textarea.current;
    if (!before || !element || before.body === value) return;
    if (before.toEndOfChange) {
      const caret = endOfChange(before.body, value);
      element.focus();
      element.setSelectionRange(caret, caret);
    } else if (document.activeElement === element) {
      element.setSelectionRange(keepCaret(before.body, value, before.start), keepCaret(before.body, value, before.end));
    }
  }, [value]);

  function changeUploading(by: number) {
    running.current += by;
    setUploading(running.current);
    onBusyChange(running.current > 0);
  }

  async function upload(files: File[], at: number) {
    // A file of the wrong type or size is refused here, before it takes a place in the text.
    const checked = files.map((file) => ({ file, check: checkUpload("body", file) }));
    const refused = checked.find(({ check }) => !check.ok);
    setRefusal(refused && !refused.check.ok ? `${refused.file.name}: ${refused.check.message}` : null);
    const started = checked
      .filter(({ check }) => check.ok)
      .map(({ file }) => {
        const uploadId = nextUpload.current++;
        return { file, uploadId, placeholder: placeholderFor(uploadId, file.name) };
      });
    if (started.length === 0) return;
    // Placed one after another, so several files keep the order they were dropped in.
    changeForUpload((body) =>
      started.reduce(
        ({ text, position }, { file, uploadId }) => {
          const start = startUpload(text, position, uploadId, file.name);
          return { text: start.body, position: start.body.indexOf(start.placeholder) + start.placeholder.length };
        },
        { text: body, position: at },
      ).text,
      { toEndOfChange: true },
    );
    changeUploading(started.length);
    await Promise.all(
      started.map(async ({ file, placeholder }) => {
        const uploaded = await uploadFile("body", file, () => {});
        if (!uploaded.ok) setRefusal(`${file.name}: ${uploaded.message}`);
        changeForUpload((body) => finishUpload(body, placeholder, uploaded.ok ? uploaded.url : null));
        changeUploading(-1);
      }),
    );
  }

  function onDrop(event: DragEvent<HTMLTextAreaElement>) {
    setDragging(false);
    const files = Array.from(event.dataTransfer.files);
    // Some drags say they carry files but hand over none: the browser drops their text as usual.
    if (files.length === 0) return;
    event.preventDefault();
    void upload(files, textareaOffsetAt(event.currentTarget, event.clientX, event.clientY));
  }

  function onPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const files = Array.from(event.clipboardData.files);
    if (files.length === 0) return;
    event.preventDefault();
    void upload(files, event.currentTarget.selectionStart);
  }

  const described = [`${id}-hint`, `${id}-status`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    // On wide screens the editor breaks out of the narrow admin column, so both halves have room.
    <section
      aria-label="Case Study"
      className="glass rounded-[2rem] p-6 sm:p-8 lg:relative lg:left-1/2 lg:w-[min(84rem,calc(100vw-4rem))] lg:-translate-x-1/2"
    >
      <label htmlFor={id} className="text-sm font-medium">
        Case Study
      </label>
      <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
        Written in Markdown: ## for a heading, **bold**, - for a list, [text](https://…) for a link. Drop or paste
        pictures and videos into the text to add them where they land ({acceptedHint("body")}); videos play muted, on
        a loop. A video from another site whose address doesn&apos;t end in .mp4 or .webm: ![description](address
        &quot;video&quot;).
      </p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <textarea
          ref={textarea}
          id={id}
          name={name}
          value={value}
          onChange={(event) => {
            const body = event.target.value;
            onChange(() => body);
          }}
          onDragOver={(event) => {
            if (!hasFiles(event.dataTransfer)) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onPaste={onPaste}
          aria-describedby={described}
          aria-invalid={error ? true : undefined}
          rows={24}
          spellCheck
          className={`${inputBase} block min-h-[28rem] w-full resize-y font-mono leading-6 lg:h-[40rem] ${dragging ? "border-accent/70 bg-accent/5" : ""}`}
        />
        <div
          aria-label="Preview"
          role="region"
          className="min-h-[28rem] overflow-y-auto rounded-xl border border-hairline bg-background/60 p-5 sm:p-8 lg:h-[40rem]"
        >
          <p aria-hidden className="mb-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            Preview
          </p>
          {preview.trim() ? (
            <CaseStudyBody markdown={preview} />
          ) : (
            <p className="text-sm text-muted">The Case Study appears here as you write it.</p>
          )}
        </div>
      </div>
      <p id={`${id}-status`} aria-live="polite" className="mt-2 text-xs">
        {uploading > 0 && <span className="text-muted">Uploading {uploading === 1 ? "1 file" : `${uploading} files`}…</span>}
        {uploading > 0 && refusal && " "}
        {refusal && <span className="text-red-300">{refusal}</span>}
      </p>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
