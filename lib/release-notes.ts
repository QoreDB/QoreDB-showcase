const EXCERPT_LENGTH = 1100;

export function getReleaseNotes(body: string) {
  // GitHub returns CRLF bodies, and the card already shows the version and date.
  return body
    .replace(/\r\n/g, "\n")
    .trim()
    .replace(/^#\s[^\n]*\n+/, "")
    .replace(/^##\s\[\d+\.\d+\.\d+\][^\n]*\n+/, "")
    .replace(/^(-{3,}\s*\n+)+/, "");
}

/** Cuts between Markdown blocks, so no list, table or emphasis is left open. */
export function getReleaseExcerpt(notes: string, maxLength = EXCERPT_LENGTH) {
  const blocks = notes.split(/\n{2,}/);
  const kept: string[] = [];
  let length = 0;

  for (const block of blocks) {
    const insideFence =
      (kept.join("\n").match(/^```/gm)?.length ?? 0) % 2 === 1;
    if (kept.length > 0 && !insideFence && length + block.length > maxLength)
      break;
    kept.push(block);
    length += block.length;
  }

  while (
    kept.length > 1 &&
    /^(#{1,6}\s[^\n]*|\*\*[^*\n]+\*\*|-{3,})$/.test(kept[kept.length - 1])
  )
    kept.pop();

  return kept.join("\n\n");
}
