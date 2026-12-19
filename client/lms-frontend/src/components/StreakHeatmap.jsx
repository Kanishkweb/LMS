import { useMemo, useState } from "react";
import { FiCalendar, FiCheckSquare, FiZap } from "react-icons/fi";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLevelClass(count, isOutOfRange) {
  if (isOutOfRange) {
    return "opacity-0 pointer-events-none";
  }
  if (!count || count <= 0) {
    return "bg-slate-200/80 dark:bg-[#161b22] border border-slate-300/60 dark:border-white/[0.08]";
  }
  if (count === 1) {
    return "bg-emerald-200 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800";
  }
  if (count <= 3) {
    return "bg-emerald-400 dark:bg-emerald-700 border border-emerald-500 dark:border-emerald-600";
  }
  if (count <= 5) {
    return "bg-emerald-500 dark:bg-emerald-500 border border-emerald-600 dark:border-emerald-400";
  }
  return "bg-emerald-600 dark:bg-emerald-400 border border-emerald-700 dark:border-emerald-300";
}

const StreakHeatmap = ({ streak = {} }) => {
  const currentYear = new Date().getFullYear();
  const [selectedRange, setSelectedRange] = useState("rolling");
  const [hoveredCell, setHoveredCell] = useState(null);

  const activityMap = useMemo(
    () => streak?.activityMap || {},
    [streak?.activityMap]
  );

  const availableYears = useMemo(() => {
    const years = new Set([currentYear, currentYear - 1]);
    Object.keys(activityMap).forEach((dateKey) => {
      const yr = Number(dateKey.slice(0, 4));
      if (!Number.isNaN(yr) && yr > 2020) years.add(yr);
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [activityMap, currentYear]);

  const { weeks, monthLabels, periodTotalActions, periodActiveDays } =
    useMemo(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let rangeStart;
      let rangeEnd;

      if (selectedRange === "rolling") {
        rangeEnd = new Date(today);
        rangeStart = new Date(today);
        rangeStart.setDate(rangeStart.getDate() - 364);
      } else {
        const yearNum = Number(selectedRange);
        rangeStart = new Date(yearNum, 0, 1);
        rangeEnd = new Date(yearNum, 11, 31);
      }

      // Align grid start to Sunday on or before rangeStart
      const gridStart = new Date(rangeStart);
      gridStart.setDate(gridStart.getDate() - gridStart.getDay());

      // Align grid end to Saturday on or after rangeEnd
      const gridEnd = new Date(rangeEnd);
      gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay()));

      const weekColumns = [];
      const labels = [];
      let totalActions = 0;
      let activeDays = 0;
      let lastLabeledMonth = -1;

      const cursor = new Date(gridStart);
      while (cursor <= gridEnd) {
        const weekIndex = weekColumns.length;
        const weekDays = [];
        let firstInRangeOfWeek = null;

        for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
          const cellDate = new Date(cursor);
          const dateKey = toDateKey(cellDate);
          const inRange = cellDate >= rangeStart && cellDate <= rangeEnd;
          const count = inRange ? activityMap[dateKey] || 0 : 0;

          if (inRange) {
            if (!firstInRangeOfWeek) firstInRangeOfWeek = cellDate;
            if (count > 0) {
              activeDays += 1;
              totalActions += count;
            }
          }

          weekDays.push({
            dateKey,
            dateObj: cellDate,
            inRange,
            count,
          });

          cursor.setDate(cursor.getDate() + 1);
        }

        if (firstInRangeOfWeek) {
          const m = firstInRangeOfWeek.getMonth();
          if (m !== lastLabeledMonth) {
            labels.push({ weekIndex, label: MONTHS[m] });
            lastLabeledMonth = m;
          }
        }

        weekColumns.push(weekDays);
      }

      return {
        weeks: weekColumns,
        monthLabels: labels,
        periodTotalActions: totalActions,
        periodActiveDays: activeDays,
      };
    }, [activityMap, selectedRange]);

  const formatCellTooltip = (cell) => {
    const formattedDate = cell.dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    if (cell.count === 0) return `No study activity on ${formattedDate}`;
    return `${cell.count} study ${
      cell.count === 1 ? "activity" : "activities"
    } on ${formattedDate}`;
  };

  return (
    <div className="surface-card p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FiCheckSquare className="h-5 w-5 text-emerald-500" />
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
              Yearly Learning Activity
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">
              {periodTotalActions}
            </strong>{" "}
            study {periodTotalActions === 1 ? "activity" : "activities"} across{" "}
            <strong className="text-zinc-950 dark:text-white">
              {periodActiveDays}
            </strong>{" "}
            active {periodActiveDays === 1 ? "day" : "days"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <FiZap className="h-3.5 w-3.5" />
            Current: {streak?.current || 0}d
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            <FiCalendar className="h-3.5 w-3.5 text-lime-700 dark:text-[#C6FF3D]" />
            Max: {streak?.longest || 0}d
          </span>
          <select
            aria-label="Select activity year"
            value={selectedRange}
            onChange={(e) => setSelectedRange(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#0A0A0E] px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:border-[#C6FF3D] focus:outline-none"
          >
            <option value="rolling">Last 365 days</option>
            {availableYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {/* Month Labels */}
          <div className="flex pl-8 mb-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400 relative h-4">
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.weekIndex}`}
                style={{ left: `${32 + m.weekIndex * 15}px` }}
                className="absolute"
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5">
            {/* Weekday Axis */}
            <div className="grid grid-rows-7 gap-[3px] pr-1.5 text-[10px] font-medium text-zinc-400 dark:text-zinc-500 select-none">
              <span className="h-3 leading-3 opacity-0">Sun</span>
              <span className="h-3 leading-3">Mon</span>
              <span className="h-3 leading-3 opacity-0">Tue</span>
              <span className="h-3 leading-3">Wed</span>
              <span className="h-3 leading-3 opacity-0">Thu</span>
              <span className="h-3 leading-3">Fri</span>
              <span className="h-3 leading-3 opacity-0">Sat</span>
            </div>

            {/* 53-Week Columns */}
            <div className="flex gap-[3px]">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                  {week.map((cell) => (
                    <button
                      key={cell.dateKey}
                      type="button"
                      title={cell.inRange ? formatCellTooltip(cell) : undefined}
                      onMouseEnter={() => cell.inRange && setHoveredCell(cell)}
                      onMouseLeave={() => setHoveredCell(null)}
                      onFocus={() => cell.inRange && setHoveredCell(cell)}
                      onBlur={() => setHoveredCell(null)}
                      aria-label={
                        cell.inRange ? formatCellTooltip(cell) : undefined
                      }
                      className={`h-3 w-3 rounded-[3px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-emerald-400 ${getLevelClass(
                        cell.count,
                        !cell.inRange
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Hover Inspection + Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-white/[0.08] text-xs">
        <span className="text-zinc-500 dark:text-zinc-400 min-h-[18px]">
          {hoveredCell
            ? formatCellTooltip(hoveredCell)
            : "Hover over any green square to inspect daily study activity"}
        </span>

        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>Less</span>
          <span className="h-3 w-3 rounded-[3px] bg-slate-200/80 dark:bg-[#161b22] border border-slate-300/60 dark:border-white/[0.08]" />
          <span className="h-3 w-3 rounded-[3px] bg-emerald-200 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800" />
          <span className="h-3 w-3 rounded-[3px] bg-emerald-400 dark:bg-emerald-700 border border-emerald-500 dark:border-emerald-600" />
          <span className="h-3 w-3 rounded-[3px] bg-emerald-500 border border-emerald-600 dark:border-emerald-400" />
          <span className="h-3 w-3 rounded-[3px] bg-emerald-600 dark:bg-emerald-400 border border-emerald-700 dark:border-emerald-300" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};

export default StreakHeatmap;
