import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { LearningProvider, useLearning } from '../context/LearningContext';

function WorkflowHarness() {
  const { loginAsDemo } = useAuth();
  const {
    enrolledCourses,
    stats,
    enrollCourse,
    unenrollCourse,
    toggleLessonComplete,
    savePlaybackPosition,
    getPlaybackPosition,
    submitQuizAttempt,
    issueCertificate,
    getCertificateEligibility,
  } = useLearning();

  const uiuxEligibility = getCertificateEligibility('ui-ux-design-systems');
  const savedPos = getPlaybackPosition('react-architecture-mastery', 'r-5');

  return (
    <div>
      <span data-testid="enrolled-count">{stats.totalEnrolled}</span>
      <span data-testid="cert-count">{stats.certificatesEarned}</span>
      <span data-testid="uiux-cert-id">{uiuxEligibility.certificate?.certificateId || 'none'}</span>
      <span data-testid="saved-pos">{savedPos}</span>
      <span data-testid="has-sql">
        {enrolledCourses.some((c) => c.id === 'sql-database-design') ? 'yes' : 'no'}
      </span>

      <button onClick={() => loginAsDemo()}>login-demo</button>
      <button onClick={() => enrollCourse('sql-database-design')}>enroll-sql</button>
      <button onClick={() => unenrollCourse('sql-database-design')}>unenroll-sql</button>
      <button onClick={() => toggleLessonComplete('react-architecture-mastery', 'r-5', true)}>
        complete-r5
      </button>
      <button onClick={() => savePlaybackPosition('react-architecture-mastery', 'r-5', 42)}>
        save-pos
      </button>
      <button
        onClick={() =>
          submitQuizAttempt('react-architecture-mastery', {
            answers: { 'rq-1': 1, 'rq-2': 2, 'rq-3': 0, 'rq-4': 1, 'rq-5': 1 },
            timeTakenSec: 90,
          })
        }
      >
        pass-react-quiz
      </button>
      <button onClick={() => issueCertificate('ui-ux-design-systems')}>issue-dup-cert</button>
      <button onClick={() => issueCertificate('python-data-analytics')}>issue-ineligible-cert</button>
    </div>
  );
}

function renderHarness() {
  return render(
    <ToastProvider>
      <AuthProvider>
        <LearningProvider>
          <WorkflowHarness />
        </LearningProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

describe('Integrated Learning Workflow & Persistence', () => {
  it('enrolls, tracks lessons, persists playback position, submits quiz, and prevents duplicate/ineligible certificates', async () => {
    renderHarness();

    await act(async () => {
      screen.getByText('login-demo').click();
    });

    expect(screen.getByTestId('enrolled-count')).toHaveTextContent('4');
    expect(screen.getByTestId('cert-count')).toHaveTextContent('1');
    const initialCertId = screen.getByTestId('uiux-cert-id').textContent;

    // Enroll & unenroll SQL course
    await act(async () => {
      screen.getByText('enroll-sql').click();
    });
    expect(screen.getByTestId('has-sql')).toHaveTextContent('yes');
    expect(screen.getByTestId('enrolled-count')).toHaveTextContent('5');

    await act(async () => {
      screen.getByText('unenroll-sql').click();
    });
    expect(screen.getByTestId('has-sql')).toHaveTextContent('no');

    // Save playback position
    await act(async () => {
      screen.getByText('save-pos').click();
    });
    expect(screen.getByTestId('saved-pos')).toHaveTextContent('42');

    // Complete lesson r-5 and verify persisted in localStorage
    await act(async () => {
      screen.getByText('complete-r5').click();
    });
    const stored = JSON.parse(window.localStorage.getItem('learnsphere_learning_store'));
    expect(stored['demo-student'].progress['react-architecture-mastery']).toContain('r-5');

    // Submit passing quiz attempt
    await act(async () => {
      screen.getByText('pass-react-quiz').click();
    });
    const storedAfterQuiz = JSON.parse(window.localStorage.getItem('learnsphere_learning_store'));
    expect(storedAfterQuiz['demo-student'].quizAttempts['react-architecture-mastery'][0].percentage).toBe(100);

    // Duplicate certificate issuance must preserve original certificate ID
    await act(async () => {
      screen.getByText('issue-dup-cert').click();
    });
    expect(screen.getByTestId('uiux-cert-id').textContent).toBe(initialCertId);
    expect(screen.getByTestId('cert-count')).toHaveTextContent('1');

    // Ineligible course certificate must be blocked
    await act(async () => {
      screen.getByText('issue-ineligible-cert').click();
    });
    expect(screen.getByTestId('cert-count')).toHaveTextContent('1');
  });
});
