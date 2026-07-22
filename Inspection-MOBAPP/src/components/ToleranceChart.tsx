import { Fragment } from "react";
import Svg, { Line, Circle, Text as SvgText } from "react-native-svg";
import type { SamplePoint } from "../sampleContent";

// Single horizontal min/max scale with each observation marked on it — a
// direct port of DimensionRangeChart from the web app's PointDetail.tsx.
// react-native-svg's API mirrors DOM SVG closely enough that the layout math
// carries over unchanged; only the element names differ (Svg/Line/Circle vs
// svg/line/circle) and viewBox scaling does the responsive-width work that
// `className="w-full h-auto"` did on the web.
export function ToleranceChart({ point }: { point: SamplePoint }) {
  const width = 320;
  const height = 100;
  const padX = 44;
  const trackY = 44;
  const min = point.minRequired ?? 0;
  const max = point.maxRequired ?? 1;

  const indexed = (point.observations ?? [])
    .map((o, i) => ({ i, o }))
    .filter((d): d is { i: number; o: number } => d.o !== null && d.o !== undefined);

  const values = [min, max, ...indexed.map(d => d.o)];
  const domainMin = Math.min(...values);
  const domainMax = Math.max(...values);
  const pad = (domainMax - domainMin) * 0.2 || 1;
  const lo = domainMin - pad;
  const hi = domainMax + pad;

  const xScale = (v: number) => padX + ((v - lo) / (hi - lo)) * (width - padX * 2);
  const xMin = xScale(min);
  const xMax = xScale(max);

  const jitter = (i: number) => (i % 3 === 0 ? 0 : i % 3 === 1 ? -10 : 10);

  return (
    <Svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height * 0.85}>
      <Line x1={padX} x2={width - padX} y1={trackY} y2={trackY} stroke="#2a2d35" strokeWidth={3} strokeLinecap="round" />
      <Line x1={xMin} x2={xMax} y1={trackY} y2={trackY} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
      <Line x1={xMin} x2={xMin} y1={trackY - 8} y2={trackY + 8} stroke="#ffffff" strokeWidth={2} />
      <Line x1={xMax} x2={xMax} y1={trackY - 8} y2={trackY + 8} stroke="#ffffff" strokeWidth={2} />
      <SvgText x={xMin} y={trackY + 28} textAnchor="middle" fontSize="12" fontWeight="600" fill="#ffffff">Min {min}</SvgText>
      <SvgText x={xMax} y={trackY + 28} textAnchor="middle" fontSize="12" fontWeight="600" fill="#ffffff">Max {max}</SvgText>

      {indexed.map(d => {
        const inRange = d.o >= min && d.o <= max;
        const cx = xScale(d.o);
        const cy = trackY + jitter(d.i);
        const color = inRange ? "#34d399" : "#f87171";
        return (
          <Fragment key={d.i}>
            {cy !== trackY && <Line x1={cx} x2={cx} y1={trackY} y2={cy} stroke={color} strokeOpacity={0.5} strokeWidth={1} />}
            <Circle cx={cx} cy={cy} r={4.5} fill={color} stroke="#13161e" strokeWidth={1.5} />
          </Fragment>
        );
      })}
    </Svg>
  );
}
