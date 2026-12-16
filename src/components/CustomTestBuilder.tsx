import { useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, Play, Save, X } from 'lucide-react';
import type { CustomTestDraft, SavedCustomTest } from '../types/typing';
import {
  clampCustomTargets,
  DEFAULT_CUSTOM_MIN_ACCURACY,
  DEFAULT_CUSTOM_TARGET_WPM,
  normalizeCustomPassageText,
} from '../utils/storage';

interface CustomTestBuilderProps {
  variant: 'classic' | 'modern';
  mode: 'create' | 'edit';
  draft: CustomTestDraft;
  editingTest?: SavedCustomTest | null;
  externalError?: string | null;
  onChangeDraft: (next: CustomTestDraft) => void;
  onSaveNew: (payload: {
    title: string;
    text: string;
    targetWpm: number;
    minAccuracy: number;
  }) => void;
  onSaveEdit: (
    id: string,
    payload: {
      title: string;
      text: string;
      targetWpm: number;
      minAccuracy: number;
    }
  ) => void;
  onStartImmediately: (payload: {
    title: string;
    text: string;
    targetWpm: number;
    minAccuracy: number;
  }) => void;
  onCancel?: () => void;
}

export function CustomTestBuilder({
  variant,
  mode,
  draft,
  editingTest,
  externalError,
  onChangeDraft,
  onSaveNew,
  onSaveEdit,
  onStartImmediately,
  onCancel,
}: CustomTestBuilderProps) {
  const [editTitle, setEditTitle] = useState(editingTest?.title ?? '');
  const [editText, setEditText] = useState(editingTest?.text ?? '');
  const [wpmInput, setWpmInput] = useState<string>(() =>
    String(
      mode === 'edit' && editingTest
        ? editingTest.targetWpm
        : draft.targetWpm || DEFAULT_CUSTOM_TARGET_WPM
    )
  );
  const [accInput, setAccInput] = useState<string>(() =>
    String(
      mode === 'edit' && editingTest
        ? editingTest.minAccuracy
        : draft.minAccuracy || DEFAULT_CUSTOM_MIN_ACCURACY
    )
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync local fields when switching into edit mode or selecting another test to edit
  useEffect(() => {
    if (mode === 'edit' && editingTest) {
      setEditTitle(editingTest.title);
      setEditText(editingTest.text);
      setWpmInput(String(editingTest.targetWpm));
      setAccInput(String(editingTest.minAccuracy));
      setErrorMsg(null);
    } else if (mode === 'create') {
      setWpmInput(String(draft.targetWpm || DEFAULT_CUSTOM_TARGET_WPM));
      setAccInput(String(draft.minAccuracy || DEFAULT_CUSTOM_MIN_ACCURACY));
      setErrorMsg(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, editingTest?.id]);

  useEffect(() => {
    if (externalError) {
      setErrorMsg(externalError);
      textareaRef.current?.focus();
    }
  }, [externalError]);

  const activeTitle = mode === 'edit' ? editTitle : draft.title;
  const activeText = mode === 'edit' ? editText : draft.text;

  const stats = useMemo(() => {
    const trimmed = activeText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = activeText.length;
    return { words, chars };
  }, [activeText]);

  const handleTitleChange = (val: string) => {
    if (mode === 'edit') {
      setEditTitle(val);
    } else {
      onChangeDraft({ ...draft, title: val });
    }
  };

  const handleTextChange = (val: string) => {
    if (errorMsg) setErrorMsg(null);
    if (mode === 'edit') {
      setEditText(val);
    } else {
      onChangeDraft({ ...draft, text: val });
    }
  };

  const handleWpmChange = (raw: string) => {
    setWpmInput(raw);
    const parsed = Number(raw);
    if (mode === 'create' && raw.trim() !== '' && Number.isFinite(parsed)) {
      const { targetWpm } = clampCustomTargets(parsed, draft.minAccuracy);
      onChangeDraft({ ...draft, targetWpm });
    }
  };

  const handleAccChange = (raw: string) => {
    setAccInput(raw);
    const parsed = Number(raw);
    if (mode === 'create' && raw.trim() !== '' && Number.isFinite(parsed)) {
      const { minAccuracy } = clampCustomTargets(draft.targetWpm, parsed);
      onChangeDraft({ ...draft, minAccuracy });
    }
  };

  const getValidatedTargets = () => {
    const parsedWpm = wpmInput.trim() === '' ? DEFAULT_CUSTOM_TARGET_WPM : Number(wpmInput);
    const parsedAcc = accInput.trim() === '' ? DEFAULT_CUSTOM_MIN_ACCURACY : Number(accInput);
    return clampCustomTargets(parsedWpm, parsedAcc);
  };

  const handleTargetsBlur = () => {
    const { targetWpm, minAccuracy } = getValidatedTargets();
    setWpmInput(String(targetWpm));
    setAccInput(String(minAccuracy));
    if (mode === 'create') {
      onChangeDraft({ ...draft, targetWpm, minAccuracy });
    }
  };

  const handleClearText = () => {
    setErrorMsg(null);
    if (mode === 'edit') {
      setEditText('');
    } else {
      onChangeDraft({ ...draft, text: '' });
    }
    textareaRef.current?.focus();
  };

  const buildPayload = (fallbackTitle: string) => {
    const normalizedText = normalizeCustomPassageText(activeText);
    if (!normalizedText) {
      setErrorMsg('Please paste or type a practice passage before continuing.');
      textareaRef.current?.focus();
      return null;
    }
    const { targetWpm, minAccuracy } = getValidatedTargets();
    const cleanedTitle = activeTitle.trim() || fallbackTitle;
    return {
      title: cleanedTitle,
      text: normalizedText,
      targetWpm,
      minAccuracy,
    };
  };

  const handleSave = () => {
    const payload = buildPayload('');
    if (!payload) return;
    if (mode === 'edit' && editingTest) {
      onSaveEdit(editingTest.id, payload);
    } else {
      onSaveNew(payload);
    }
  };

  const handleStart = () => {
    const payload = buildPayload('Custom Text');
    if (!payload) return;
    onStartImmediately(payload);
  };

  const isClassic = variant === 'classic';

  return (
    <div
      className={
        isClassic
          ? 'mt-2.5 rounded-xs border border-[#8DB6E8] bg-[#F7FAFE] p-3'
          : 'mt-4 rounded-2xl border border-sky-200 bg-sky-50/50 p-5 shadow-2xs'
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={
              isClassic
                ? 'text-xs font-bold text-[#0F294A]'
                : 'text-sm font-extrabold text-slate-900'
            }
          >
            {mode === 'edit' ? 'Edit Custom Test' : 'Custom Test Builder'}
          </span>
          {mode === 'create' && (
            <span
              className={
                isClassic
                  ? 'rounded-xs bg-[#E3EFFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F62C5]'
                  : 'rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700'
              }
            >
              Auto-saved draft
            </span>
          )}
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={
              isClassic
                ? 'inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-200/70 hover:text-slate-800'
                : 'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-white hover:text-slate-800'
            }
          >
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
        )}
      </div>

      {/* Test Name + Targets Row */}
      <div
        className={
          isClassic
            ? 'mt-2.5 grid gap-2 sm:grid-cols-[1fr_105px_105px]'
            : 'mt-3.5 grid gap-3 sm:grid-cols-[1fr_130px_130px]'
        }
      >
        <div>
          <label
            htmlFor={`custom-test-name-${variant}`}
            className={
              isClassic
                ? 'block text-[11px] font-bold text-[#1E3A5F]'
                : 'block text-xs font-bold text-slate-600'
            }
          >
            Test Name
          </label>
          <input
            id={`custom-test-name-${variant}`}
            type="text"
            maxLength={80}
            value={activeTitle}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g., My SSC Practice 1 or Office Letter"
            className={
              isClassic
                ? 'mt-1 w-full rounded-xs border border-[#9BB8D8] bg-white px-2.5 py-1 text-xs text-slate-900 outline-none focus:border-[#0078D7] focus:ring-1 focus:ring-[#0078D7]'
                : 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
            }
          />
        </div>

        <div>
          <label
            htmlFor={`custom-target-wpm-${variant}`}
            className={
              isClassic
                ? 'block text-[11px] font-bold text-[#1E3A5F]'
                : 'block text-xs font-bold text-slate-600'
            }
          >
            Target Net WPM
          </label>
          <input
            id={`custom-target-wpm-${variant}`}
            type="number"
            min={5}
            max={250}
            value={wpmInput}
            onChange={(e) => handleWpmChange(e.target.value)}
            onBlur={handleTargetsBlur}
            className={
              isClassic
                ? 'mt-1 w-full rounded-xs border border-[#9BB8D8] bg-white px-2 py-1 text-xs text-slate-900 outline-none focus:border-[#0078D7] focus:ring-1 focus:ring-[#0078D7]'
                : 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
            }
          />
        </div>

        <div>
          <label
            htmlFor={`custom-min-acc-${variant}`}
            className={
              isClassic
                ? 'block text-[11px] font-bold text-[#1E3A5F]'
                : 'block text-xs font-bold text-slate-600'
            }
          >
            Min Accuracy %
          </label>
          <input
            id={`custom-min-acc-${variant}`}
            type="number"
            min={50}
            max={100}
            value={accInput}
            onChange={(e) => handleAccChange(e.target.value)}
            onBlur={handleTargetsBlur}
            className={
              isClassic
                ? 'mt-1 w-full rounded-xs border border-[#9BB8D8] bg-white px-2 py-1 text-xs text-slate-900 outline-none focus:border-[#0078D7] focus:ring-1 focus:ring-[#0078D7]'
                : 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
            }
          />
        </div>
      </div>

      {/* Passage Textarea */}
      <div className={isClassic ? 'mt-2.5' : 'mt-3.5'}>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`custom-passage-text-${variant}`}
            className={
              isClassic
                ? 'text-[11px] font-bold text-[#1E3A5F]'
                : 'text-xs font-bold text-slate-600'
            }
          >
            Paste / Type Passage
          </label>
          <div className="flex items-center gap-2.5">
            <span
              className={
                isClassic
                  ? 'text-[11px] font-medium text-slate-500'
                  : 'text-xs font-medium text-slate-500'
              }
            >
              {stats.words} {stats.words === 1 ? 'word' : 'words'} • {stats.chars}{' '}
              {stats.chars === 1 ? 'char' : 'chars'}
            </span>
            <button
              type="button"
              onClick={handleClearText}
              disabled={activeText.length === 0}
              className={
                isClassic
                  ? 'inline-flex items-center gap-1 rounded-xs border border-[#B9CADC] bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45'
                  : 'inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45'
              }
            >
              <Eraser className="h-3 w-3" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          ref={textareaRef}
          id={`custom-passage-text-${variant}`}
          value={activeText}
          onChange={(e) => handleTextChange(e.target.value)}
          rows={isClassic ? 4 : 5}
          placeholder="Paste or type your practice passage here (SSC exam text, essays, office letters, study notes)..."
          className={
            isClassic
              ? 'mt-1 w-full rounded-xs border border-[#9BB8D8] bg-white px-2.5 py-2 font-serif text-xs leading-relaxed text-slate-900 outline-none focus:border-[#0078D7] focus:ring-1 focus:ring-[#0078D7]'
              : 'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
          }
        />

        {errorMsg && (
          <p
            role="alert"
            className={
              isClassic
                ? 'mt-1 text-[11px] font-semibold text-rose-700'
                : 'mt-1.5 text-xs font-semibold text-rose-600'
            }
          >
            {errorMsg}
          </p>
        )}
      </div>

      {/* Actions */}
      <div
        className={
          isClassic
            ? 'mt-2.5 flex flex-wrap items-center justify-end gap-2'
            : 'mt-4 flex flex-wrap items-center justify-end gap-2.5'
        }
      >
        <button
          type="button"
          onClick={handleStart}
          className={
            isClassic
              ? 'inline-flex items-center gap-1.5 rounded-sm border border-[#0F62C5] bg-white px-3 py-1 text-xs font-bold text-[#0F62C5] hover:bg-[#EAF3FC]'
              : 'inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-4 py-2 text-xs font-bold text-sky-700 hover:bg-sky-50'
          }
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Start Immediately
        </button>

        <button
          type="button"
          onClick={handleSave}
          className={
            isClassic
              ? 'inline-flex items-center gap-1.5 rounded-sm bg-[#0F62C5] px-3.5 py-1 text-xs font-bold text-white shadow-2xs hover:bg-[#0B52A8]'
              : 'inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-500'
          }
        >
          <Save className="h-3.5 w-3.5" />
          {mode === 'edit' ? 'Save Changes' : 'Save Test'}
        </button>
      </div>
    </div>
  );
}
