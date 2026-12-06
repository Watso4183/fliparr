"use client";

import Sheet from "./Sheet";
import { RATING_SOURCES, passesRating } from "@/lib/ratings";
import type { DiscoverMovie, RatingFilter, YearFilter } from "@/lib/types";

const pill =
  "font-data cursor-pointer rounded-full border px-3.5 py-2 text-[0.6rem] tracking-[0.16em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-screen/70 focus-visible:outline-none";
const pillOn = "border-screen bg-screen text-pit";
const pillOff = "border-edge text-muted hover:text-screen";

const DECADE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: "2020s", min: 2020, max: null },
  { label: "2010s", min: 2010, max: 2019 },
  { label: "2000s", min: 2000, max: 2009 },
  { label: "90s", min: 1990, max: 1999 },
  { label: "80s", min: 1980, max: 1989 },
  { label: "Classic (<80)", min: null, max: 1979 },
];

export function passesYear(movie: DiscoverMovie, year: YearFilter): boolean {
  if (year.min === null && year.max === null) return true;
  if (!movie.year) return false;
  if (year.min !== null && movie.year < year.min) return false;
  if (year.max !== null && movie.year > year.max) return false;
  return true;
}

/**
 * The deck's filters: genre (off by default — multiple selections widen the
 * deck, a movie shows if it matches any), minimum rating, and release year.
 */
export default function GenreSheet({
  open,
  onClose,
  deck,
  selected,
  onChange,
  rating,
  onRatingChange,
  year,
  onYearChange,
}: {
  open: boolean;
  onClose: () => void;
  deck: DiscoverMovie[];
  selected: string[];
  onChange: (genres: string[]) => void;
  rating: RatingFilter;
  onRatingChange: (rating: RatingFilter) => void;
  year: YearFilter;
  onYearChange: (year: YearFilter) => void;
}) {
  const counts = new Map<string, number>();
  for (const movie of deck) {
    for (const genre of movie.genres) {
      counts.set(genre, (counts.get(genre) ?? 0) + 1);
    }
  }
  const genres = [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );

  function toggle(genre: string) {
    onChange(
      selected.includes(genre)
        ? selected.filter((g) => g !== genre)
        : [...selected, genre],
    );
  }

  function pickSource(source: RatingFilter["source"]) {
    const def = RATING_SOURCES.find((s) => s.key === source);
    // Default a freshly picked source to its middle threshold.
    onRatingChange({ source, min: def?.steps[1] ?? 0 });
  }

  function togglePreset(min: number | null, max: number | null) {
    const isSame = year.min === min && year.max === max;
    onYearChange(isSame ? { min: null, max: null } : { min, max });
  }

  function handleYearInput(bound: "min" | "max", raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    const parsed = digits.length === 4 ? Number(digits) : null;
    onYearChange({ ...year, [bound]: parsed });
  }

  const yearActive = year.min !== null || year.max !== null;
  const active = selected.length > 0 || rating.source !== "any" || yearActive;
  const matching = deck.filter(
    (m) =>
      (selected.length === 0 || m.genres.some((g) => selected.includes(g))) &&
      passesRating(m, rating) &&
      passesYear(m, year),
  ).length;

  const steps = RATING_SOURCES.find((s) => s.key === rating.source);

  return (
    <Sheet open={open} onClose={onClose} title="Filters">
      <div className="pb-5">
        <p className="font-data mb-3 text-[0.58rem] tracking-[0.22em] text-muted uppercase">
          Minimum rating
        </p>
        <div className="flex flex-wrap gap-2">
          {RATING_SOURCES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => pickSource(s.key)}
              aria-pressed={rating.source === s.key}
              className={`${pill} ${rating.source === s.key ? pillOn : pillOff}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        {steps && steps.steps.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {steps.steps.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onRatingChange({ source: rating.source, min: n })}
                aria-pressed={rating.min === n}
                className={`${pill} ${rating.min === n ? pillOn : pillOff}`}
              >
                {steps.format(n)}+
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-edge py-5">
        <p className="font-data mb-3 text-[0.58rem] tracking-[0.22em] text-muted uppercase">
          Release year
        </p>
        <div className="flex flex-wrap gap-2">
          {DECADE_PRESETS.map((preset) => {
            const on = year.min === preset.min && year.max === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => togglePreset(preset.min, preset.max)}
                aria-pressed={on}
                className={`${pill} ${on ? pillOn : pillOff}`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            placeholder="From (e.g. 1995)"
            defaultValue={year.min ?? ""}
            key={`min-${year.min ?? "empty"}`}
            onChange={(e) => handleYearInput("min", e.target.value)}
            aria-label="Minimum release year"
            className="font-data w-full rounded-full border border-edge bg-transparent px-3.5 py-2 text-[0.62rem] tracking-[0.14em] text-screen placeholder:text-muted/50 focus:border-screen focus:outline-none tabular-nums"
          />
          <span className="font-data text-[0.6rem] text-muted uppercase">to</span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="To (e.g. 2024)"
            defaultValue={year.max ?? ""}
            key={`max-${year.max ?? "empty"}`}
            onChange={(e) => handleYearInput("max", e.target.value)}
            aria-label="Maximum release year"
            className="font-data w-full rounded-full border border-edge bg-transparent px-3.5 py-2 text-[0.62rem] tracking-[0.14em] text-screen placeholder:text-muted/50 focus:border-screen focus:outline-none tabular-nums"
          />
        </div>
      </div>

      <p className="font-data border-t border-edge pt-5 pb-3 text-[0.58rem] tracking-[0.22em] text-muted uppercase">
        Genre
      </p>
      <div className="flex flex-wrap gap-2 pb-5">
        {genres.map(([genre, count]) => {
          const on = selected.includes(genre);
          return (
            <button
              key={genre}
              type="button"
              onClick={() => toggle(genre)}
              aria-pressed={on}
              className={`font-data cursor-pointer rounded-full border px-3.5 py-2 text-[0.6rem] tracking-[0.16em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-screen/70 focus-visible:outline-none ${
                on
                  ? "border-screen bg-screen text-pit"
                  : "border-edge text-muted hover:text-screen"
              }`}
            >
              {genre}
              <span className={on ? "text-pit/60" : "text-muted/60"}>
                {" "}
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-edge py-4">
        <span className="font-data text-[0.62rem] tracking-[0.18em] text-muted uppercase tabular-nums">
          {active ? `${matching} of ${deck.length}` : `Showing all ${deck.length}`}
        </span>
        <button
          type="button"
          onClick={() => {
            onChange([]);
            onRatingChange({ source: "any", min: 0 });
            onYearChange({ min: null, max: null });
          }}
          disabled={!active}
          className="font-data cursor-pointer rounded-full border border-edge px-4 py-2 text-[0.6rem] tracking-[0.18em] text-screen uppercase transition-colors hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-screen/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-30"
        >
          Clear
        </button>
      </div>
    </Sheet>
  );
}
