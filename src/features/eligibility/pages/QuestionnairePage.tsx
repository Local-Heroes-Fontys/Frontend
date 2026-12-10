import { useId, useState } from 'react';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { Actions } from '../../../shared/ui/Actions';
import { ArrowLink } from '../../../shared/ui/ArrowLink';
import { ArrowTextLink } from '../../../shared/ui/ArrowTextLink';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { Panel } from '../../../shared/ui/Panel';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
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
      <AsyncContent state={questions}>{(list) => <Questionnaire questions={list} />}</AsyncContent>
    </section>
  );
}

function Questionnaire({ questions }: { questions: EligibilityQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result>();
  const { submit, submitting, error } = useSubmit(eligibilityApi.check);
  const questionId = useId();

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
    <>
      <p>
        Beantwoord {questions.length} korte {questions.length === 1 ? 'vraag' : 'vragen'} met ja of
        nee. Dan zie je of je in aanmerking komt voor het Jeugdfonds Sport &amp; Cultuur. We bewaren
        je antwoorden niet.
      </p>
      {/* One question per screen; the key resets the focus per question. A Panel, not a form:
          each answer button acts on its own, there is nothing to submit. */}
      <Panel key={question.id}>
        <Eyebrow>
          Vraag {index + 1} van {questions.length}
        </Eyebrow>
        <ProgressBar value={index + 1} max={questions.length} label="Voortgang" />
        <h2 id={questionId}>{question.question}</h2>
        <Actions labelledBy={questionId}>
          {[true, false].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={answers[question.id] === value}
              disabled={submitting}
              onClick={() => void answer(value)}
            >
              {value ? 'Ja' : 'Nee'}
            </button>
          ))}
        </Actions>
        <ErrorMessage error={error} />
        {index > 0 && (
          <Actions>
            <button type="button" disabled={submitting} onClick={() => setIndex(index - 1)}>
              Vorige vraag
            </button>
          </Actions>
        )}
      </Panel>
    </>
  );
}

/** Flow screen M14: the result, how to apply, and the way back to the Jeugdfonds or the activities. */
function Outcome({ result }: { result: Result }) {
  return (
    <>
      <Panel tone={result.eligible ? 'brand' : 'surface'} role="status">
        <h2>
          {result.eligible
            ? 'Je komt waarschijnlijk in aanmerking'
            : 'Je komt waarschijnlijk niet in aanmerking'}
        </h2>
        <p>{result.message}</p>
      </Panel>
      <h2>{result.eligible ? 'Zo vraag je het aan' : 'Andere regelingen'}</h2>
      <FundList funds={result.funds} />
      <Actions>
        <ArrowLink to={paths.activities}>Bekijk activiteiten</ArrowLink>
        <ArrowTextLink to={paths.jeugdfonds}>Terug naar financiële hulp</ArrowTextLink>
      </Actions>
    </>
  );
}
