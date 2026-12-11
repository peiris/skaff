import { useKeyboard } from "@opentui/react";
import { useState } from "react";
import { palette } from "@/lib/palette";
import { OptionCardBody } from "@/components/option-card-body";
import type { OptionCardGridProps } from "@/types/prompt-props";

// The one option design for Font and Features: bordered cards that share their border lines, so
// there is no gap between them. Every card is on screen at once — no scrolling, no scrollbar
// (STYLEGUIDE.md §5, Option cards). 2 rows per grid row + 1 closing line.
//
// Active card: the rule above and the rule below it are accent, junction to junction.
// Hovered card: its label and marker brighten. Nothing is filled and no line changes: lines sit
// mid-cell, so a fill can never line up with them (every attempt left a gap, a notch or a broken
// neighbour line). Junctions and side lines always stay rule.
export function OptionCardGrid({ kind, items, columns, cellWidth, labelWidth, activeIndex, onActive, onPress }: OptionCardGridProps) {
  const [hovered, setHovered] = useState(-1);
  const count = items.length;
  const rows = Math.ceil(count / columns);
  const activeRow = Math.floor(activeIndex / columns);
  const activeColumn = activeIndex % columns;
  const width = 1 + columns * (cellWidth + 1);
  const near = (value: number, target: number) => value === target || value === target + 1;

  useKeyboard((key) => {
    if (columns > 1 && (key.name === "right" || key.name === "l")) {
      onActive((activeIndex + 1) % count);
    } else if (columns > 1 && (key.name === "left" || key.name === "h")) {
      onActive((activeIndex + count - 1) % count);
    } else if (key.name === "down" || key.name === "j" || key.name === "up" || key.name === "k") {
      const step = key.name === "down" || key.name === "j" ? 1 : rows - 1;
      const target = ((activeRow + step) % rows) * columns + activeColumn;
      // A short last row has no card under the right-hand columns: stay put.
      if (target < count) {
        onActive(target);
      }
    }
  });

  const segment = (row: number, column: number) => ({
    fg: column === activeColumn && near(row, activeRow) ? palette.accent : palette.rule,
    text: "─".repeat(cellWidth),
  });

  // Line `row` sits above grid row `row`; line `rows` closes the grid.
  const line = (row: number) => {
    const glyphs = row === 0 ? "╭┬╮" : row === rows ? "╰┴╯" : "├┼┤";
    return (
      <text key={`line-${row}`} height={1} wrapMode="none">
        {Array.from({ length: columns + 1 }, (_, column) => {
          const rule = column < columns ? segment(row, column) : null;
          return [
            <span key={`joint-${column}`} fg={palette.rule}>
              {glyphs[column === 0 ? 0 : column === columns ? 2 : 1]}
            </span>,
            rule ? (
              <span key={`rule-${column}`} fg={rule.fg}>
                {rule.text}
              </span>
            ) : null,
          ];
        })}
      </text>
    );
  };

  const bar = (column: number) => (
    <text key={`bar-${column}`} fg={palette.rule}>
      │
    </text>
  );

  return (
    <box flexDirection="column" width={width} flexShrink={0}>
      {Array.from({ length: rows }, (_, row) => [
        line(row),
        <box key={`row-${row}`} flexDirection="row" width={width} height={1}>
          {Array.from({ length: columns }, (_, column) => {
            const index = row * columns + column;
            const item = items[index];
            return [
              bar(column),
              <box
                key={`cell-${column}`}
                width={cellWidth}
                height={1}
                flexShrink={0}
                onMouseDown={() => (item ? onPress(index) : undefined)}
                onMouseOver={() => setHovered(index)}
                onMouseOut={() => setHovered((current) => (current === index ? -1 : current))}
              >
                {item ? (
                  <OptionCardBody kind={kind} label={item.label} description={item.description} labelWidth={labelWidth} width={cellWidth} selected={item.selected} active={index === activeIndex} hovered={index === hovered} />
                ) : null}
              </box>,
            ];
          })}
          {bar(columns)}
        </box>,
      ])}
      {line(rows)}
    </box>
  );
}
