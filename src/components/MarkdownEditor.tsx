import React, { useRef, useState } from 'react';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  PenLine,
  Quote,
  Strikethrough,
  Terminal,
} from 'lucide-react';
import { WhatsAppMarkdown } from './WhatsAppMarkdown';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  id = 'pub-content',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [viewMode, setViewMode] = useState<'write' | 'preview' | 'split'>('write');

  const wrapSelection = (before: string, after: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const nextValue =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const insertLinePrefix = (prefix: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const needsLeadingNewline = start > lineStart && value.slice(lineStart, start).trim() !== '';
    const insertion = `${needsLeadingNewline ? '\n' : ''}${prefix}${selected}`;

    const nextValue = value.slice(0, start) + insertion + value.slice(end);
    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const pos = start + insertion.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const insertBlock = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const prefix = start > 0 && value[start - 1] !== '\n' ? '\n\n' : '';
    const suffix = end < value.length && value[end] !== '\n' ? '\n\n' : '';
    const nextValue = value.slice(0, start) + prefix + snippet + suffix + value.slice(end);
    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const pos = start + prefix.length + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="rounded-lg border border-[#D4D7D0] dark:border-[#23282E] bg-white dark:bg-[#13171A] overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4D7D0] dark:border-[#23282E] bg-[#F5F6F2] dark:bg-[#0F1215] px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => wrapSelection('*', '*', 'teks tebal')}
            title="Tebal (*teks*)"
            aria-label="Tebal"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('_', '_', 'teks miring')}
            title="Miring (_teks_)"
            aria-label="Miring"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('~', '~', 'coret')}
            title="Coret (~teks~)"
            aria-label="Coret"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Strikethrough className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('`', '`', 'kode')}
            title="Monospace (`kode`)"
            aria-label="Monospace"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Code className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertBlock('```\nBlok catatan / data teknis\n```')}
            title="Blok Kode (```)"
            aria-label="Blok Kode"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Terminal className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[#D4D7D0] dark:bg-[#23282E]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => insertLinePrefix('## ', 'Subjudul Bagian')}
            title="Subjudul (## )"
            aria-label="Subjudul"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertLinePrefix('> ', 'Kutipan atau sumber penting')}
            title="Kutipan (> )"
            aria-label="Kutipan"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertLinePrefix('- ', 'Poin daftar')}
            title="Daftar Poin (- )"
            aria-label="Daftar Poin"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertLinePrefix('1. ', 'Langkah atau urutan')}
            title="Daftar Bernomor (1. )"
            aria-label="Daftar Bernomor"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('[', '](https://)', 'Teks Tautan')}
            title="Sisipkan Tautan"
            aria-label="Sisipkan Tautan"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertBlock('---')}
            title="Garis Pemisah (---)"
            aria-label="Garis Pemisah"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-[#3B424A] dark:text-[#9CA3AF] hover:bg-[#E4E6E0] dark:hover:bg-[#1C2127] hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 rounded border border-[#D4D7D0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('write')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'write'
                ? 'bg-[#334728] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F]'
                : 'text-[#4E555E] dark:text-[#9CA3AF]'
            }`}
          >
            <PenLine className="h-3 w-3" />
            <span>Tulis</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'preview'
                ? 'bg-[#334728] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F]'
                : 'text-[#4E555E] dark:text-[#9CA3AF]'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Pratinjau</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'split'
                ? 'bg-[#334728] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F]'
                : 'text-[#4E555E] dark:text-[#9CA3AF]'
            }`}
          >
            <span>Split</span>
          </button>
        </div>
      </div>

      {/* Editor / Preview Area */}
      <div
        className={
          viewMode === 'split'
            ? 'grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#D4D7D0] dark:divide-[#23282E]'
            : ''
        }
      >
        {(viewMode === 'write' || viewMode === 'split') && (
          <textarea
            id={id}
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={14}
            placeholder="Tulis isi dokumen menggunakan format Markdown WhatsApp: *tebal*, _miring_, ~coret~, `kode`, > kutipan, - daftar, ## subjudul..."
            className="w-full resize-y bg-transparent p-4 text-sm font-mono-tabular leading-relaxed text-[#111418] dark:text-[#F1F3F5] placeholder:text-[#5E6670] dark:placeholder:text-[#6B7280] focus:outline-none"
          />
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className="min-h-[340px] max-h-[560px] overflow-y-auto p-4 sm:p-5 bg-[#F5F6F2] dark:bg-[#0E1114]">
            {value.trim() ? (
              <WhatsAppMarkdown content={value} />
            ) : (
              <p className="text-sm text-[#5E6670] dark:text-[#6B7280] italic">
                Pratinjau dokumen akan tampil di sini...
              </p>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-[#D4D7D0] dark:border-[#23282E] bg-[#F5F6F2] dark:bg-[#0F1215] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4E555E] dark:text-[#9CA3AF]">
        <span>
          Mendukung Markdown WhatsApp: *tebal*, _miring_, ~coret~, `kode`, ```blok```, &gt; kutipan, - daftar
        </span>
        <span className="tabular-nums">{value.length.toLocaleString('id-ID')} karakter</span>
      </div>
    </div>
  );
};
