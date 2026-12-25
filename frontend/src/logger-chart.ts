// The plot of the data logger tab: temperatures and the other numbers in the main plot (left and right axes), a band
// per pressure unit under it, the on/off states as lanes at the bottom, the time axis, the hatched stretches without
// data. Drawn in a 1000-unit wide SVG that scales to the panel's width.

import { nothing, svg, type SVGTemplateResult } from "lit";
import {
  commonGaps, extentOf, gaps, layout, niceScale, onStretches, stepPath, timeTicks, type Place, type Point,
} from "./logger.ts";

export const WIDTH = 1000;
export const LEFT = 76; // room for the left axis
export const RIGHT = 56;
export const PLOT = WIDTH - LEFT - RIGHT;
export const TOP = 24;
const MAIN = 280;
const BAND = 80; // a pressure band
const LANE = 20;
const SPACE = 28;
const AXIS = 22; // the time labels

export interface ChartSeries {
  key: string;
  name: string;
  unit: string | null;
  onoff: boolean;
  color: string;
  points: Point[];
}

interface Band {
  kind: "main" | "pressure";
  unit?: string;
  top: number;
  height: number;
  left?: { scale: ReturnType<typeof niceScale>; units: string[]; series: ChartSeries[] };
  right?: { scale: ReturnType<typeof niceScale>; units: string[]; series: ChartSeries[] };
}

/** The bands of the series shown, top to bottom, with their scales; the lanes; and the chart's height. */
export function plan(shown: ChartSeries[], start: number, end: number): {
  bands: Band[];
  lanes: { series: ChartSeries; top: number }[];
  axisTop: number;
  height: number;
} {
  const { places, pressures } = layout(shown);
  const side = (list: ChartSeries[]) => {
    if (!list.length) return undefined;
    const extents = list.map((s) => extentOf(s.points, start, end)).filter((e): e is [number, number] => e !== null);
    const scale = extents.length
      ? niceScale(Math.min(...extents.map((e) => e[0])), Math.max(...extents.map((e) => e[1])))
      : niceScale(0, 1);
    return { scale, units: [...new Set(list.map((s) => s.unit ?? ""))].filter(Boolean), series: list };
  };
  const where = (s: ChartSeries): Place => places[s.key];
  const bands: Band[] = [];
  let y = TOP;
  const main = shown.filter((s) => where(s).band === "main");
  if (main.length) {
    bands.push({
      kind: "main", top: y, height: MAIN,
      left: side(main.filter((s) => (where(s) as { side: string }).side === "left")),
      right: side(main.filter((s) => (where(s) as { side: string }).side === "right")),
    });
    y += MAIN + SPACE;
  }
  for (const unit of pressures) {
    const list = shown.filter((s) => { const p = where(s); return p.band === "pressure" && p.unit === unit; });
    bands.push({ kind: "pressure", unit, top: y, height: BAND, left: side(list) });
    y += BAND + SPACE;
  }
  const lanes = shown.filter((s) => where(s).band === "lane").map((series, i) => ({ series, top: y + i * LANE }));
  y += lanes.length * LANE;
  if (lanes.length) y += 4;
  return { bands, lanes, axisTop: y, height: y + AXIS };
}

/** The x of a time in the plot. */
export const xOf = (t: number, start: number, end: number): number =>
  LEFT + ((Math.min(Math.max(t, start), end) - start) / (end - start)) * PLOT;

export function chart(options: {
  shown: ChartSeries[];
  start: number;
  end: number;
  tickText: (t: number, step: number) => string;
  valueText: (v: number) => string;
  gapText: string;
  onText: string;
  offset: (t: number) => number; // local time minus UTC at a time, seconds
}): { body: SVGTemplateResult; height: number; axisTop: number } {
  const { shown, start, end } = options;
  const layoutPlan = plan(shown, start, end);
  const { bands, lanes, axisTop, height } = layoutPlan;
  const x = (t: number) => xOf(t, start, end);
  const { ticks, step } = timeTicks(start, end, 8, options.offset);
  const hatch = (from: number, to: number, top: number, h: number) =>
    svg`<rect class="gap" x=${x(from)} y=${top} width=${Math.max(0.5, x(to) - x(from))} height=${h}
      fill="url(#logger-gap)"><title>${options.gapText}</title></rect>`;

  const bandBody = (band: Band) => {
    const yOf = (scale: ReturnType<typeof niceScale>) => (v: number) =>
      band.top + band.height - ((v - scale.min) / (scale.max - scale.min || 1)) * band.height;
    const all = [...(band.left?.series ?? []), ...(band.right?.series ?? [])];
    const missing = commonGaps(all.map((s) => gaps(s.points, start, end)));
    const grid = band.left ?? band.right!;
    const gridY = yOf(grid.scale);
    const axis = (sideOf: NonNullable<Band["left"]>, right: boolean) => {
      const at = yOf(sideOf.scale);
      const anchor = right ? "start" : "end";
      const tx = right ? LEFT + PLOT + 6 : LEFT - 6;
      return svg`${sideOf.scale.ticks.map((v) => svg`<text x=${tx} y=${at(v) + 4} text-anchor=${anchor}>${options.valueText(v)}</text>`)}
        <text class="unit" x=${right ? LEFT + PLOT + 6 : LEFT - 6} y=${band.top - 8} text-anchor=${anchor}>${sideOf.units.join(", ")}</text>`;
    };
    const lines = (sideOf: Band["left"]) => sideOf
      ? sideOf.series.map((s) => {
          const d = stepPath(s.points, start, end, PLOT, yOf(sideOf.scale));
          return d ? svg`<path class="series" transform=${`translate(${LEFT},0)`} d=${d} stroke=${s.color}></path>` : nothing;
        })
      : nothing;
    return svg`<g class="band">
      <g class="grid">${grid.scale.ticks.map((v) => svg`<line x1=${LEFT} x2=${LEFT + PLOT} y1=${gridY(v)} y2=${gridY(v)}></line>`)}</g>
      ${missing.map(([a, b]) => hatch(a, b, band.top, band.height))}
      ${band.left ? axis(band.left, false) : nothing}
      ${band.right ? axis(band.right, true) : nothing}
      ${lines(band.left)}${lines(band.right)}
      <rect class="frame" x=${LEFT} y=${band.top} width=${PLOT} height=${band.height}></rect>
    </g>`;
  };

  const laneBody = ({ series, top }: { series: ChartSeries; top: number }) => svg`<g class="lane">
    <text class="lane-name" x=${LEFT - 6} y=${top + LANE / 2 + 4} text-anchor="end">${series.name.length > 10 ? `${series.name.slice(0, 9)}…` : series.name}<title>${series.name}</title></text>
    <line class="base" x1=${LEFT} x2=${LEFT + PLOT} y1=${top + LANE - 3} y2=${top + LANE - 3}></line>
    ${gaps(series.points, start, end).map(([a, b]) => hatch(a, b, top + 2, LANE - 4))}
    ${onStretches(series.points, start, end).map(([a, b]) => svg`<rect class="on" x=${x(a)} y=${top + 3}
      width=${Math.max(1, x(b) - x(a))} height=${LANE - 6} fill=${series.color}><title>${series.name}: ${options.onText}</title></rect>`)}
  </g>`;

  const body = svg`
    <defs><pattern id="logger-gap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
    ${bands.map(bandBody)}
    ${lanes.map(laneBody)}
    <g class="time">
      ${ticks.map((t) => svg`<line x1=${x(t)} x2=${x(t)} y1=${TOP} y2=${axisTop}></line>
        <text x=${x(t)} y=${axisTop + 15} text-anchor="middle">${options.tickText(t, step)}</text>`)}
    </g>`;
  return { body, height, axisTop };
}
