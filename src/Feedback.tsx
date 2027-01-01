import {
  MAX_COMMENT,
  MAX_DIFFICULTY,
  type FeedbackStatus,
  type Solve,
} from "@jeremyyap/shared/web/feedback";
import { useFeedback } from "@jeremyyap/shared/web/useFeedback";
import { IconThumbDown, IconThumbUp } from "@tabler/icons-react";
import { useRef, useState, type KeyboardEvent } from "react";

type Props = { date: string; solve: Solve };

const DIFFICULTIES = Array.from({ length: MAX_DIFFICULTY }, (_, i) => i + 1);

const MESSAGES: Record<FeedbackStatus, string> = {
  idle: "Only the setter sees this.",
  saving: "Saving…",
  saved: "Saved, thanks!",
  failed: "That didn't save. Try again later.",
};

const TABS = ["Difficulty", "Like it?", "Comment"];

// Asks what the player thought, once they've solved the puzzle. Each tap is
// saved straight away, and a second tap on a choice takes it back. Each
// question has a tab, marked with a corner once it's answered.
export default function Feedback({ date, solve }: Props) {
  // In development, /api is the live site.
  const { feedback, status, update } = useFeedback(
    date,
    solve,
    import.meta.env.PROD,
  );
  const { difficulty, liked } = feedback;
  const [comment, setComment] = useState(feedback.comment);
  const isSent = comment.trim() === feedback.comment;

  const toggleLiked = (value: boolean) =>
    update({ liked: liked === value ? null : value });

  const [tab, setTab] = useState(0);
  const tabButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const answered = [
    difficulty !== null,
    liked !== null,
    feedback.comment !== "",
  ];

  const handleTabKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) {
      e.preventDefault();
      const next = (tab + step + TABS.length) % TABS.length;
      setTab(next);
      tabButtons.current[next]?.focus();
    }
  };

  return (
    <section className="feedback" aria-label="Feedback">
      <div className="feedback-tabs" role="tablist" onKeyDown={handleTabKey}>
        {TABS.map((name, i) => (
          <button
            key={name}
            ref={(button) => {
              tabButtons.current[i] = button;
            }}
            type="button"
            role="tab"
            id={`feedback-tab-${i}`}
            aria-controls="feedback-panel"
            aria-selected={tab === i}
            aria-label={answered[i] ? `${name} (answered)` : name}
            tabIndex={tab === i ? 0 : -1}
            className={answered[i] ? "answered" : undefined}
            onClick={() => setTab(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        id="feedback-panel"
        role="tabpanel"
        aria-labelledby={`feedback-tab-${tab}`}
      >
        {tab === 0 && (
          <div
            className="feedback-choices"
            role="group"
            aria-label={`How hard was it? From 1, easy, to ${MAX_DIFFICULTY}, hard`}
          >
            {DIFFICULTIES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={difficulty === value}
                onClick={() =>
                  update({ difficulty: difficulty === value ? null : value })
                }
              >
                {value}
                {value === 1 && <small>Easy</small>}
                {value === MAX_DIFFICULTY && <small>Hard</small>}
              </button>
            ))}
          </div>
        )}
        {tab === 1 && (
          <div
            className="feedback-choices"
            role="group"
            aria-label="Did you like it?"
          >
            <button
              type="button"
              aria-label="Yes"
              aria-pressed={liked === true}
              onClick={() => toggleLiked(true)}
            >
              <IconThumbUp size={22} />
            </button>
            <button
              type="button"
              aria-label="No"
              aria-pressed={liked === false}
              onClick={() => toggleLiked(false)}
            >
              <IconThumbDown size={22} />
            </button>
          </div>
        )}
        {tab === 2 && (
          <form
            className="feedback-comment"
            onSubmit={(e) => {
              e.preventDefault();
              update({ comment: comment.trim() });
            }}
          >
            <input
              type="text"
              aria-label="Anything to add?"
              placeholder="Anything to add?"
              maxLength={MAX_COMMENT}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" disabled={isSent}>
              {isSent && feedback.comment ? "Sent" : "Send"}
            </button>
          </form>
        )}
      </div>
      {/* An unsent comment isn't saved, even if the other answers are. */}
      <p role="status">
        {MESSAGES[tab === 2 && !isSent && status === "saved" ? "idle" : status]}
      </p>
    </section>
  );
}
