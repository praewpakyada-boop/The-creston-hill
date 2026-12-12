import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Pure extraction test without triggering Firebase browser SDK initialization.
function extractText(doc: {
  body?: {
    content?: Array<{
      endIndex?: number;
      paragraph?: { elements?: Array<{ textRun?: { content?: string } }> };
      table?: {
        tableRows?: Array<{
          tableCells?: Array<{
            content?: Array<{
              endIndex?: number;
              paragraph?: { elements?: Array<{ textRun?: { content?: string } }> };
            }>;
          }>;
        }>;
      };
    }>;
  };
}) {
  const chunks: string[] = [];
  let maxEndIndex = 1;
  const walk = (elements?: NonNullable<typeof doc.body>['content']) => {
    if (!Array.isArray(elements)) return;
    for (const el of elements) {
      if (typeof el.endIndex === 'number' && el.endIndex > maxEndIndex) {
        maxEndIndex = el.endIndex;
      }
      if (el.paragraph?.elements) {
        for (const pe of el.paragraph.elements) {
          if (pe.textRun?.content) chunks.push(pe.textRun.content);
        }
      }
      if (el.table?.tableRows) {
        for (const row of el.table.tableRows) {
          for (const cell of row.tableCells ?? []) {
            walk(cell.content);
          }
        }
      }
    }
  };
  walk(doc.body?.content);
  return {
    plainText: chunks.join('').replace(/\n{3,}/g, '\n\n').trim(),
    endIndex: maxEndIndex,
  };
}

describe('Google Docs structural element parsing', () => {
  it('extracts paragraphs and table text with accurate endIndex', () => {
    const result = extractText({
      body: {
        content: [
          {
            endIndex: 25,
            paragraph: {
              elements: [{ textRun: { content: 'THE CRESTON HILL Brief\n' } }],
            },
          },
          {
            endIndex: 52,
            table: {
              tableRows: [
                {
                  tableCells: [
                    {
                      content: [
                        {
                          endIndex: 51,
                          paragraph: {
                            elements: [{ textRun: { content: 'Type A — 645 sq.m.\n' } }],
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
    });

    assert.equal(result.endIndex, 52);
    assert.match(result.plainText, /THE CRESTON HILL Brief/);
    assert.match(result.plainText, /Type A — 645 sq\.m\./);
  });
});
