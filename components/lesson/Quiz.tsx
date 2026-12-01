"use client";

import * as React from "react";

export interface Question {
  q: string;
  options: string[];
  /** Index of the correct option. */
  answer: number;
  explain: string;
}

export function Quiz({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = React.useState<Array<number | null>>(() => questions.map(() => null));
  const done = picked.filter((p) => p !== null).length;
  const right = picked.filter((p, i) => p === questions[i].answer).length;
  return (
    <section className="quiz" aria-labelledby="quiz-title">
      <h2 id="quiz-title">Kuis</h2>
      <ol>
        {questions.map((item, i) => {
          const choice = picked[i];
          return (
            <li key={item.q}>
              <p className="quiz-q">{item.q}</p>
              <div className="quiz-options" role="group" aria-label={`Pilihan untuk soal ${i + 1}`}>
                {item.options.map((option, j) => {
                  const state = choice === null ? undefined : j === item.answer ? "right" : j === choice ? "wrong" : undefined;
                  return (
                    <button
                      key={option}
                      type="button"
                      className="quiz-option"
                      data-state={state}
                      disabled={choice !== null}
                      onClick={() => setPicked((list) => list.map((p, k) => (k === i ? j : p)))}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {choice !== null ? (
                <p className="quiz-explain" role="status">
                  <strong>{choice === item.answer ? "Benar." : "Belum tepat."}</strong> {item.explain}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="quiz-score">
        {done === questions.length ? `Skor: ${right} dari ${questions.length}.` : `${done} dari ${questions.length} soal dijawab.`}
        {done ? (
          <button type="button" className="link-button" onClick={() => setPicked(questions.map(() => null))}>
            Ulangi
          </button>
        ) : null}
      </p>
    </section>
  );
}
