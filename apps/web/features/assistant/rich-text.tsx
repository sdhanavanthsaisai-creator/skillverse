import { Fragment, type ReactNode } from 'react';

/** Tiny markdown renderer for AI answers: paragraphs, bullets, bold and inline code. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let index = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`${keyPrefix}-t${index++}`}>{text.slice(lastIndex, match.index)}</Fragment>,
      );
    }
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b${index++}`} className="text-ink font-semibold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      nodes.push(
        <code
          key={`${keyPrefix}-c${index++}`}
          className="bg-bg/70 text-secondary rounded px-1.5 py-0.5 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIndex = match.index + token.length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(<Fragment key={`${keyPrefix}-t${index++}`}>{text.slice(lastIndex)}</Fragment>);
  }
  return nodes;
}

export function RichText({ content }: { content: string }) {
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key} className="my-2 space-y-1.5">
        {listItems.map((item, itemIndex) => (
          <li key={itemIndex} className="flex gap-2.5">
            <span
              className="bg-secondary mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
              aria-hidden="true"
            />
            <span>{renderInline(item, `${key}-${itemIndex}`)}</span>
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  content.split('\n').forEach((rawLine, lineIndex) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`list-${lineIndex}`);
      return;
    }

    const bullet = line.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      listItems.push(bullet[1] ?? '');
      return;
    }

    flushList(`list-${lineIndex}`);

    const numbered = line.match(/^(\d+)[.)]\s+(.*)$/);
    if (numbered) {
      blocks.push(
        <p key={`num-${lineIndex}`} className="my-1.5 flex gap-2.5">
          <span className="text-secondary font-semibold">{numbered[1]}.</span>
          <span>{renderInline(numbered[2] ?? '', `num-${lineIndex}`)}</span>
        </p>,
      );
      return;
    }

    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) {
      blocks.push(
        <p key={`head-${lineIndex}`} className="text-ink mt-3 text-sm font-bold">
          {renderInline(heading[1] ?? '', `head-${lineIndex}`)}
        </p>,
      );
      return;
    }

    blocks.push(
      <p key={`p-${lineIndex}`} className="my-1.5 leading-relaxed">
        {renderInline(line, `p-${lineIndex}`)}
      </p>,
    );
  });

  flushList('list-last');

  return <div className="text-ink/90 text-sm leading-relaxed">{blocks}</div>;
}
