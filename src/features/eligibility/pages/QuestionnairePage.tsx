import { useState } from 'react';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { ArrowTextLink } from '../../../shared/ui/ArrowTextLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { FundList } from '../../funds/components/FundList';
import type { EligibilityQuestion } from '../api';
import { eligibilityApi } from '../api';

type Result = Awaited<ReturnType<typeof eligibilityApi.check>>;

/**
 * BPMN process 1: "Show the eligibility questionnaire" -> "Answer the questionnaire" -> "Show the
 * result and how to apply to Jeugdfonds" -> "Explore activities". Parents only. As the flow
 * screens: M13 "The check", one question per screen, then M14 "Outcome", which is only shown here
 * (the Backend stores neither the answers nor the result).
 */
export function QuestionnairePage() {
  const questions = useAsync(eligibilityApi.questions, 'eligibility-questions');
  return (
    <section>
      <h1>Kom ik in aanmerking?</h1>
      <p>
        Een paar korte vragen over het Jeugdfonds Sport &amp; Cultuur. Het antwoord zie je meteen.
      </p>
      <AsyncContent state={questions}>{(list) => <Questionnaire questions={list} />}</AsyncContent>
    </section>
  );
}

function Questionnaire({ questions }: { questions: EligibilityQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result>();
  const { submit, submitting, error } = useSubmit(eligibilityApi.check);

  if (result) return <Outcome result={result} />;

  const question = questions[index];
  const isLast = index === questions.length - 1;

  async function answer(value: boolean) {
    const next = { ...answers, [question.id]: value };
    setAnswers(next);
    if (!isLast) {
      setIndex(index + 1);
      return;
    }
    // The last answer sends them all; every question has an answer by then.
    setResult(await submit(next));
  }

  return (
    <div className="max-w-2xl">
      <p>
        Beantwoord {questions.length} korte vragen met ja of nee. We bewaren je antwoorden niet.
      </p>
      {/* One question per screen; the key resets the focus and the radio buttons per question. */}
      <form key={question.id} onSubmit={(event) => event.preventDefault()}>
        <p className="m-0! text-label font-semibold tracking-wide text-accent-hover uppercase">
          Vraag {index + 1} van {questions.length}
        </p>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-white"
          role="progressbar"
          aria-label="Voortgang"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={index + 1}
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>
        <fieldset className="border-0! bg-transparent! p-0!">
          <legend className="mb-4 px-0! text-2xl leading-snug">{question.question}</legend>
          <div className="flex-row! flex-wrap gap-3">
            {[true, false].map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={answers[question.id] === value}
                className={answers[question.id] === value ? 'button-primary min-w-32' : 'min-w-32'}
                disabled={submitting}
                onClick={() => void answer(value)}
              >
                {value ? 'Ja' : 'Nee'}
              </button>
            ))}
          </div>
        </fieldset>
        <ErrorMessage error={error} />
        {index > 0 && (
          <div className="items-start">
            <button type="button" disabled={submitting} onClick={() => setIndex(index - 1)}>
              Vorige vraag
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

/** Flow screen M14: the result, how to apply, and the way back to the Jeugdfonds or the activities. */
function Outcome({ result }: { result: Result }) {
  return (
    <div>
      <div
        role="status"
        className={`my-6 rounded-tl-[28px] rounded-br-[28px] p-6 md:p-8 ${result.eligible ? 'bg-brand text-white' : 'bg-surface'}`}
      >
        <h2 className={`mt-0! ${result.eligible ? 'text-white!' : ''}`}>
          {result.eligible
            ? 'Je komt waarschijnlijk in aanmerking'
            : 'Je komt waarschijnlijk niet in aanmerking'}
        </h2>
        <p className={`mb-0! ${result.eligible ? 'text-white' : ''}`}>{result.message}</p>
      </div>
      <h2>{result.eligible ? 'Zo vraag je het aan' : 'Andere regelingen'}</h2>
      <FundList funds={result.funds} />
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <ArrowLink to={paths.activities}>Naar de activiteiten</ArrowLink>
        <ArrowTextLink to={paths.jeugdfonds}>Terug naar het Jeugdfonds</ArrowTextLink>
      </div>
    </div>
  );
}
