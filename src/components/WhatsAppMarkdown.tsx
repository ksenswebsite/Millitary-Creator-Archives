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
          className="font-mono-tabular text-[0.875em] px-1.5 py-0.5 rounded bg-[#E6E8E2] text-[#111418] dark:bg-[#1C2127] dark:text-[#E2E6EC]"
        >
          {token.slice(3, -3)}
        </code>
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={key}
          className="font-mono-tabular text-[0.875em] px-1.5 py-0.5 rounded bg-[#E6E8E2] text-[#111418] dark:bg-[#1C2127] dark:text-[#E2E6EC]"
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
            className="underline decoration-[#334728]/50 dark:decoration-[#D4B46A]/60 underline-offset-4 text-[#334728] dark:text-[#D4B46A] hover:opacity-80 transition-opacity"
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
          className="underline decoration-[#334728]/50 dark:decoration-[#D4B46A]/60 underline-offset-4 break-all text-[#334728] dark:text-[#D4B46A] hover:opacity-80 transition-opacity"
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
          className="my-5 overflow-x-auto rounded-lg border border-[#D4D7D0] dark:border-[#23282E] bg-[#E8EAE4]/75 dark:bg-[#13171A] p-4 text-sm font-mono-tabular text-[#111418] dark:text-[#E2E6EC] leading-relaxed"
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
          className="my-7 border-t border-[#D4D7D0] dark:border-[#23282E]"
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
          className="mt-7 mb-2.5 text-lg md:text-xl font-semibold text-[#111418] dark:text-[#F8FAFC] tracking-tight"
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
          className="mt-8 mb-3 font-serif-editorial text-xl md:text-2xl font-bold text-[#111418] dark:text-[#F8FAFC] tracking-tight"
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
          className="mt-9 mb-3 font-serif-editorial text-2xl md:text-3xl font-bold text-[#111418] dark:text-[#F8FAFC] tracking-tight"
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
          className="my-6 rounded-lg border border-[#D4D7D0] border-l-4 border-l-[#334728] dark:border-[#23282E] dark:border-l-[#D4B46A] bg-white dark:bg-[#13171A] px-5 py-4 font-serif-editorial italic text-[17px] leading-relaxed text-[#272D35] dark:text-[#D5DBE3] shadow-[0_1px_2px_rgba(17,20,24,0.03)] dark:shadow-none"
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
          className="my-4 space-y-2 pl-5 list-disc marker:text-[#334728] dark:marker:text-[#B89B5E]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-[1.75] text-[#242930] dark:text-[#D5DBE3]">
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
          className="my-4 space-y-2 pl-5 list-decimal marker:font-mono-tabular marker:text-sm marker:text-[#334728] dark:marker:text-[#B89B5E]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-[1.75] text-[#242930] dark:text-[#D5DBE3]">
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
      <p key={`p-${i}`} className="my-4 leading-[1.8] text-[#242930] dark:text-[#D5DBE3]">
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
    <div className={`text-[16px] md:text-[17px] max-w-none break-words ${className}`}>
      {blocks}
    </div>
  );
};
