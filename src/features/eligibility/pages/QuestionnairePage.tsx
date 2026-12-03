import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '../../../app/paths';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Card } from '../../../shared/ui/Card';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { FundList } from '../../funds/components/FundList';
import type { EligibilityQuestion } from '../api';
import { eligibilityApi } from '../api';

/**
 * BPMN process 1: "Show the eligibility questionnaire" -> "Answer the questionnaire" -> "Show the
 * result and how to apply to Jeugdfonds" -> "Explore activities". Parents only.
 */
export function QuestionnairePage() {
  const questions = useAsync(eligibilityApi.questions, 'eligibility-questions');
  return (
    <section>
      <h1>Kom ik in aanmerking voor Jeugdfonds?</h1>
      <AsyncContent state={questions}>{(list) => <Questionnaire questions={list} />}</AsyncContent>
    </section>
  );
}

function Questionnaire({ questions }: { questions: EligibilityQuestion[] }) {
  // Every question must be answered; unanswered ones stay missing, so the button stays disabled.
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const { submit, submitting, error } = useSubmit(eligibilityApi.check);
  const [result, setResult] = useState<Awaited<ReturnType<typeof eligibilityApi.check>>>();
  const complete = questions.every((question) => question.id in answers);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setResult(await submit(answers));
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        {questions.map((question) => (
          <fieldset key={question.id}>
            <legend>{question.question}</legend>
            {[true, false].map((value) => (
              <label key={String(value)}>
                <input
                  type="radio"
                  name={question.id}
                  checked={answers[question.id] === value}
                  onChange={() => setAnswers((current) => ({ ...current, [question.id]: value }))}
                />{' '}
                {value ? 'Ja' : 'Nee'}{' '}
              </label>
            ))}
          </fieldset>
        ))}
        <ErrorMessage error={error} />
        <button type="submit" disabled={!complete || submitting}>
          Bekijk het resultaat
        </button>
      </form>

      {result && (
        <Card
          title={result.eligible ? 'Je komt waarschijnlijk in aanmerking' : 'Waarschijnlijk niet'}
          actions={<Link to={paths.activities}>Verder: activiteiten ontdekken</Link>}
        >
          <p>{result.message}</p>
          <h3>Zo vraag je het aan</h3>
          <FundList funds={result.funds} />
        </Card>
      )}
    </>
  );
}
