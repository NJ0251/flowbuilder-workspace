import { PAGE_WIDTH } from "../lib/elementStyle";

export const RULER_SIZE = 24;
const STAGE_PAD = 40; // matches p-10 on the stage wrapper

function buildTicks(max, majorStep = 100, minorStep = 20) {
  const ticks = [];
  for (let pos = 0; pos <= max; pos += minorStep) {
    ticks.push({ pos, major: pos % majorStep === 0 });
  }
  return ticks;
}

export function HorizontalRuler({ zoom, scrollLeft, selectedBox, canvasOffsetX = STAGE_PAD }) {
  const ticks = buildTicks(PAGE_WIDTH);
  return (
    <div
      data-testid="ruler-horizontal"
      style={{ height: RULER_SIZE }}
      className="relative min-w-0 flex-1 overflow-hidden border-b border-slate-200 bg-slate-50 select-none"
    >
      {selectedBox && (
        <div
          data-testid="ruler-highlight-x"
          style={{
            left: canvasOffsetX + selectedBox.x * zoom - scrollLeft,
            width: Math.max(2, selectedBox.width * zoom),
          }}
          className="absolute inset-y-0 bg-blue-500/15 ring-1 ring-blue-500/40"
        />
      )}
      {ticks.map(({ pos, major }) => {
        const left = canvasOffsetX + pos * zoom - scrollLeft;
        return (
          <div
            key={pos}
            style={{ left }}
            className="pointer-events-none absolute bottom-0 flex flex-col items-start"
          >
            {major && (
              <span className="translate-x-0.5 font-mono text-[9px] leading-none text-slate-500">
                {pos}
              </span>
            )}
            <span className={`w-px bg-slate-300 ${major ? "h-2.5 bg-slate-400" : "h-1.5"}`} />
          </div>
        );
      })}
    </div>
  );
}

export function VerticalRuler({ pageHeight, zoom, scrollTop, selectedBox }) {
  const ticks = buildTicks(pageHeight);
  return (
    <div
      data-testid="ruler-vertical"
      style={{ width: RULER_SIZE }}
      className="relative min-h-0 shrink-0 overflow-hidden border-r border-slate-200 bg-slate-50 select-none"
    >
      {selectedBox && (
        <div
          data-testid="ruler-highlight-y"
          style={{
            top: STAGE_PAD + selectedBox.y * zoom - scrollTop,
            height: Math.max(2, selectedBox.height * zoom),
          }}
          className="absolute inset-x-0 bg-blue-500/15 ring-1 ring-blue-500/40"
        />
      )}
      {ticks.map(({ pos, major }) => {
        const top = STAGE_PAD + pos * zoom - scrollTop;
        return (
          <div
            key={pos}
            style={{ top }}
            className="pointer-events-none absolute right-0 flex items-start"
          >
            {major && (
              <span
                style={{ writingMode: "vertical-rl" }}
                className="mr-0.5 rotate-180 font-mono text-[9px] leading-none text-slate-500"
              >
                {pos}
              </span>
            )}
            <span className={`h-px bg-slate-300 ${major ? "w-2.5 bg-slate-400" : "w-1.5"}`} />
          </div>
        );
      })}
    </div>
  );
}
