import type { FeedbackSummary } from "@jeremyyap/shared/lambda/feedback";
import { MAX_DIFFICULTY } from "@jeremyyap/shared/web/feedback";
import { IconMessage, IconThumbUp } from "@tabler/icons-react";
import { useState } from "react";
import { formatTime } from "../stopwatch";

type Props = {
  summary: FeedbackSummary;
  onRemove: (date: string, id: string) => void;
};

const LEVELS = Array.from({ length: MAX_DIFFICULTY }, (_, i) => i + 1);

export const ResultsKey = () => (
  <p className="results-key">
    Difficulty: easy{" "}
    {LEVELS.map((level) => (
      <span key={level} className={`level-${level}`}>
        {level}
      </span>
    ))}{" "}
    hard
  </p>
);

// What players thought of a puzzle.
export default function Results({ summary, onRemove }: Props) {
  const { date, difficulty, liked, hints, seconds, comments } = summary;
  const [isOpen, setIsOpen] = useState(false);
  const votes = liked.yes + liked.no;
  const levels = LEVELS.map((level) => ({
    level,
    players: difficulty.counts[level - 1],
  })).filter(({ players }) => players > 0);

  return (
    <div className="results">
      <div className="results-line">
        {difficulty.average !== null && (
          <>
            <span title="Average difficulty">
              {difficulty.average.toFixed(1)} / {MAX_DIFFICULTY}
            </span>
            <div
              className="results-bar"
              role="img"
              aria-label={levels
                .map(({ level, players }) => `Rated ${level}: ${players}`)
                .join(", ")}
            >
              {levels.map(({ level, players }) => (
                <span
                  key={level}
                  className={`level-${level}`}
                  style={{ flexGrow: players }}
                  title={`Rated ${level}: ${players}`}
                >
                  {players}
                </span>
              ))}
            </div>
          </>
        )}
        {votes > 0 && (
          <span title={`${liked.yes} of ${votes} liked it`}>
            <IconThumbUp size={17} aria-label="Liked by" />{" "}
            {Math.round((100 * liked.yes) / votes)}%
          </span>
        )}
        {comments.length > 0 && (
          <button
            type="button"
            className="plain-button link-button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            <IconMessage size={17} aria-label="Comments" /> {comments.length}
          </button>
        )}
      </div>
      <p className="results-solves">
        {[
          seconds !== null && `Typical time ${formatTime(seconds)}`,
          hints !== null && `${Math.round(hints * 100)}% used hints`,
        ]
          .filter(Boolean)
          .join(", ")}
      </p>
      {isOpen && comments.length > 0 && (
        <ul className="results-comments">
          {comments.map(({ id, comment, difficulty, hints, seconds }) => (
            <li key={id}>
              <span>{comment}</span>{" "}
              <span className="results-solves">
                {[
                  difficulty !== null && `Difficulty ${difficulty}`,
                  seconds !== null && formatTime(seconds),
                  hints && "used hints",
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>{" "}
              <button
                type="button"
                className="plain-button link-button results-solves"
                onClick={() => {
                  if (confirm("Remove this player's feedback?")) {
                    onRemove(date, id);
                  }
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
