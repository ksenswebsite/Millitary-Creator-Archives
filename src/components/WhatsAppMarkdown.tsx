import React from 'react';
import { isValidSafeUrl } from '../lib/validation';

interface WhatsAppMarkdownProps {
  content: string;
  className?: string;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  // Supports: ```mono```, `inline code`, [label](url), *bold*, **bold**, _italic_, ~strike~, ~~strike~~, bare https:// URLs
  const tokenRegex =
    /(```[^`]+```|`[^`]+`|\[[^\]]+\]\(([^)]+)\)|\*\*[^*]+\*\*|\*[^*\n]+\*|~~[^~]+~~|~[^~\n]+~|_[^_\n]+_|https?:\/\/[^\s<)]+)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('```') && token.endsWith('```') && token.length > 6) {
      nodes.push(
        <code
          key={key}
          className="font-mono-tabular text-[0.86em] px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#111418] dark:bg-[#1C2127] dark:text-[#E2E6EC]"
        >
          {token.slice(3, -3)}
        </code>
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={key}
          className="font-mono-tabular text-[0.86em] px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#111418] dark:bg-[#1C2127] dark:text-[#E2E6EC]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[') && match[2]) {
      const labelEnd = token.indexOf('](');
      const label = token.slice(1, labelEnd);
      const rawUrl = match[2].trim();
      if (isValidSafeUrl(rawUrl)) {
        nodes.push(
          <a
            key={key}
            href={rawUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[#275D38]/50 dark:decoration-[#D4B46A]/60 underline-offset-4 text-[#275D38] dark:text-[#D4B46A] hover:opacity-80 transition-opacity"
          >
            {renderInline(label, `${key}-lnk`)}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#111418] dark:text-[#F8FAFC]">
          {renderInline(token.slice(2, -2), `${key}-b2`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#111418] dark:text-[#F8FAFC]">
          {renderInline(token.slice(1, -1), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('~~') && token.endsWith('~~') && token.length > 4) {
      nodes.push(
        <del key={key} className="line-through opacity-75">
          {renderInline(token.slice(2, -2), `${key}-s2`)}
        </del>
      );
    } else if (token.startsWith('~') && token.endsWith('~') && token.length > 2) {
      nodes.push(
        <del key={key} className="line-through opacity-75">
          {renderInline(token.slice(1, -1), `${key}-s`)}
        </del>
      );
    } else if (token.startsWith('_') && token.endsWith('_') && token.length > 2) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    } else if (
      (token.startsWith('https://') || token.startsWith('http://')) &&
      isValidSafeUrl(token)
    ) {
      nodes.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#275D38]/50 dark:decoration-[#D4B46A]/60 underline-offset-4 break-all text-[#275D38] dark:text-[#D4B46A] hover:opacity-80 transition-opacity"
        >
          {token}
        </a>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export const WhatsAppMarkdown: React.FC<WhatsAppMarkdownProps> = ({
  content,
  className = '',
}) => {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-4 overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#23282E] bg-[#F1F5F9] dark:bg-[#13171A] p-3.5 text-xs sm:text-[13px] font-mono-tabular text-[#111418] dark:text-[#E2E6EC] leading-relaxed"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Blank line
    if (trimmed === '') {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`hr-${i}`}
          className="my-6 border-t border-[#E2E8F0] dark:border-[#23282E]"
        />
      );
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="mt-6 mb-2 text-base md:text-[17px] font-semibold text-[#111418] dark:text-[#F8FAFC] tracking-tight"
        >
          {renderInline(trimmed.slice(4), `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="mt-7 mb-2.5 font-serif-editorial text-lg md:text-xl font-bold text-[#111418] dark:text-[#F8FAFC] tracking-tight"
        >
          {renderInline(trimmed.slice(3), `h2-${i}`)}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={`h1-${i}`}
          className="mt-8 mb-2.5 font-serif-editorial text-xl md:text-2xl font-bold text-[#111418] dark:text-[#F8FAFC] tracking-tight"
        >
          {renderInline(trimmed.slice(2), `h1-${i}`)}
        </h2>
      );
      i++;
      continue;
    }

    // Blockquote (> text)
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-5 rounded-lg border border-[#E2E8F0] border-l-4 border-l-[#275D38] dark:border-[#23282E] dark:border-l-[#D4B46A] bg-white dark:bg-[#13171A] px-4 py-3.5 font-serif-editorial italic text-[14.5px] sm:text-[15.5px] leading-relaxed text-[#1E293B] dark:text-[#D5DBE3] shadow-2xs dark:shadow-none"
        >
          {quoteLines.map((qLine, qIdx) => (
            <p key={qIdx} className={qIdx > 0 ? 'mt-2' : ''}>
              {renderInline(qLine, `bq-${i}-${qIdx}`)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (- item or * item)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="my-3.5 space-y-1.5 pl-5 list-disc marker:text-[#275D38] dark:marker:text-[#B89B5E]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-[1.72] text-[#1E293B] dark:text-[#D5DBE3]">
              {renderInline(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-3.5 space-y-1.5 pl-5 list-decimal marker:font-mono-tabular marker:text-xs sm:marker:text-sm marker:text-[#275D38] dark:marker:text-[#B89B5E]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-[1.72] text-[#1E293B] dark:text-[#D5DBE3]">
              {renderInline(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('# ') &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-3.5 leading-[1.72] text-[#1E293B] dark:text-[#D5DBE3]">
        {paraLines.map((pLine, pIdx) => (
          <React.Fragment key={pIdx}>
            {pIdx > 0 && <br />}
            {renderInline(pLine, `p-${i}-${pIdx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return (
    <div className={`text-[14px] sm:text-[15px] max-w-none break-words ${className}`}>
      {blocks}
    </div>
  );
};
