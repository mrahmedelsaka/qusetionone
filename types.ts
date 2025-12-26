
export enum QuestionType {
  TRUE_FALSE = 'TRUE_FALSE',
  MCQ = 'MCQ',
  FILL_IN = 'FILL_IN',
  TERM = 'TERM'
}

export interface Question {
  id: number;
  type: QuestionType;
  text: string;
  options?: string[];
  correctAnswer: string | boolean;
}

export interface QuizState {
  studentName: string;
  currentQuestionIndex: number;
  score: number;
  timeLeft: number;
  isStarted: boolean;
  isFinished: boolean;
  answers: Record<number, any>;
  showFeedback: 'correct' | 'wrong' | null;
}
