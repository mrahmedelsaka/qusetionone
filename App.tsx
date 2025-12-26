
import React, { useState, useEffect, useCallback } from 'react';
import { questions } from './questions';
import { QuizState, QuestionType } from './types';

// Components
const Header: React.FC = () => (
  <header className="bg-indigo-700 text-white p-6 rounded-b-3xl shadow-lg mb-8 text-center">
    <h1 className="text-2xl font-bold mb-1">اعداد م / احمد السقا</h1>
    <p className="text-indigo-100 text-lg">رقم الهاتف: 01284836916</p>
  </header>
);

const Footer: React.FC = () => (
  <footer className="mt-auto py-6 text-center text-gray-500 border-t border-gray-200">
    <p className="font-bold text-indigo-600">مدرس البرمجة والذكاء الاصطناعى</p>
  </footer>
);

const App: React.FC = () => {
  const [state, setState] = useState<QuizState>({
    studentName: '',
    currentQuestionIndex: 0,
    score: 0,
    timeLeft: 40 * 60, // 40 minutes in seconds
    isStarted: false,
    isFinished: false,
    answers: {},
    showFeedback: null,
  });

  const [inputAnswer, setInputAnswer] = useState('');

  // Timer Effect
  useEffect(() => {
    let timer: any;
    if (state.isStarted && !state.isFinished && state.timeLeft > 0) {
      timer = setInterval(() => {
        setState(prev => {
          if (prev.timeLeft <= 1) {
            return { ...prev, timeLeft: 0, isFinished: true };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [state.isStarted, state.isFinished, state.timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (state.studentName.trim().length >= 3) {
      setState(prev => ({ ...prev, isStarted: true }));
    } else {
      alert('الرجاء إدخال اسمك الثلاثي');
    }
  };

  const handleAnswer = (answer: string | boolean) => {
    if (state.showFeedback) return;

    const currentQ = questions[state.currentQuestionIndex];
    let isCorrect = false;

    if (currentQ.type === QuestionType.TRUE_FALSE || currentQ.type === QuestionType.MCQ) {
      isCorrect = answer === currentQ.correctAnswer;
    } else {
      // For text inputs, normalized comparison
      const normalizedAnswer = String(answer).trim().toLowerCase();
      const normalizedCorrect = String(currentQ.correctAnswer).trim().toLowerCase();
      isCorrect = normalizedAnswer === normalizedCorrect || normalizedAnswer.includes(normalizedCorrect) && normalizedCorrect.length > 2;
    }

    setState(prev => ({
      ...prev,
      score: isCorrect ? prev.score + 1 : prev.score,
      showFeedback: isCorrect ? 'correct' : 'wrong',
      answers: { ...prev.answers, [currentQ.id]: answer }
    }));

    // Auto move to next after 1.5 seconds
    setTimeout(() => {
      setState(prev => {
        const nextIndex = prev.currentQuestionIndex + 1;
        const isFinished = nextIndex >= questions.length;
        return {
          ...prev,
          currentQuestionIndex: isFinished ? prev.currentQuestionIndex : nextIndex,
          isFinished: isFinished,
          showFeedback: null
        };
      });
      setInputAnswer('');
    }, 1500);
  };

  const currentQ = questions[state.currentQuestionIndex];

  if (!state.isStarted) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border-t-8 border-indigo-600">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">بيانات الطالب</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">الاسم الثلاثي:</label>
                <input
                  type="text"
                  value={state.studentName}
                  onChange={(e) => setState(prev => ({ ...prev, studentName: e.target.value }))}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                  placeholder="أدخل اسمك هنا..."
                />
              </div>
              <button
                onClick={handleStart}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl text-lg font-bold hover:bg-indigo-700 transition-colors shadow-lg"
              >
                ابدأ الاختبار
              </button>
              <p className="text-sm text-center text-gray-500 mt-4">
                مدة الاختبار: 40 دقيقة | عدد الأسئلة: 100 سؤال
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (state.isFinished) {
    const percentage = (state.score / questions.length) * 100;
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-lg text-center border-t-8 border-green-500">
            <div className="mb-6">
              <span className="text-6xl">🎓</span>
            </div>
            <h2 className="text-3xl font-bold mb-4 text-gray-800">انتهى الاختبار!</h2>
            <p className="text-xl text-gray-600 mb-2">الطالب: <span className="font-bold text-indigo-600">{state.studentName}</span></p>
            <div className="my-8 p-6 bg-gray-50 rounded-2xl">
              <div className="text-5xl font-black text-indigo-700 mb-2">{state.score} / 100</div>
              <div className="text-lg text-gray-500">درجتك النهائية</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 mb-8">
              <div 
                className={`h-4 rounded-full ${percentage >= 50 ? 'bg-green-500' : 'bg-red-500'}`} 
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
            <p className={`text-2xl font-bold ${percentage >= 50 ? 'text-green-600' : 'text-red-600'}`}>
              {percentage >= 50 ? 'مبروك النجاح!' : 'حظ موفق في المرة القادمة'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              إعادة الاختبار
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-grow px-4 pb-12 max-w-3xl mx-auto w-full">
        {/* Quiz Info Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex justify-between items-center sticky top-4 z-10 border border-indigo-100">
          <div className="flex items-center space-x-reverse space-x-2">
            <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg font-bold">
              السؤال {state.currentQuestionIndex + 1} / 100
            </span>
          </div>
          <div className={`flex items-center font-mono font-bold text-lg ${state.timeLeft < 60 ? 'text-red-600 animate-pulse' : 'text-indigo-600'}`}>
            <span className="ml-2">⏱️</span>
            {formatTime(state.timeLeft)}
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white p-8 rounded-3xl shadow-xl relative overflow-hidden transition-all border border-gray-100 min-h-[400px] flex flex-col">
          {state.showFeedback && (
            <div className={`absolute inset-0 flex items-center justify-center z-20 backdrop-blur-sm ${state.showFeedback === 'correct' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
              <div className={`p-8 rounded-full shadow-2xl animate-bounce ${state.showFeedback === 'correct' ? 'bg-green-500' : 'bg-red-500'}`}>
                {state.showFeedback === 'correct' ? (
                  <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                ) : (
                  <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                )}
              </div>
            </div>
          )}

          <div className="mb-8">
            <span className="text-sm font-bold text-indigo-400 uppercase tracking-widest block mb-2">
              {currentQ.type === QuestionType.TRUE_FALSE ? 'صح أو خطأ' : 
               currentQ.type === QuestionType.MCQ ? 'اختيار من متعدد' : 
               currentQ.type === QuestionType.FILL_IN ? 'أكمل الفراغ' : 'المصطلح العلمي'}
            </span>
            <h3 className="text-2xl font-bold text-gray-800 leading-relaxed">
              {currentQ.text}
            </h3>
          </div>

          <div className="flex-grow flex flex-col justify-center">
            {currentQ.type === QuestionType.TRUE_FALSE && (
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleAnswer(true)}
                  disabled={!!state.showFeedback}
                  className="p-6 rounded-2xl border-2 border-green-200 hover:bg-green-500 hover:text-white hover:border-green-500 transition-all text-xl font-bold flex flex-col items-center group"
                >
                  <span className="text-3xl mb-2 group-hover:scale-125 transition-transform">✅</span>
                  صواب
                </button>
                <button
                  onClick={() => handleAnswer(false)}
                  disabled={!!state.showFeedback}
                  className="p-6 rounded-2xl border-2 border-red-200 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all text-xl font-bold flex flex-col items-center group"
                >
                  <span className="text-3xl mb-2 group-hover:scale-125 transition-transform">❌</span>
                  خطأ
                </button>
              </div>
            )}

            {currentQ.type === QuestionType.MCQ && (
              <div className="space-y-3">
                {currentQ.options?.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(option)}
                    disabled={!!state.showFeedback}
                    className="w-full p-5 text-right rounded-2xl border-2 border-gray-100 hover:border-indigo-400 hover:bg-indigo-50 transition-all text-lg font-medium flex items-center justify-between group"
                  >
                    <span>{option}</span>
                    <span className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm group-hover:bg-indigo-600 group-hover:text-white">
                      {['أ', 'ب', 'ج'][idx]}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {(currentQ.type === QuestionType.FILL_IN || currentQ.type === QuestionType.TERM) && (
              <div className="space-y-4">
                <input
                  type="text"
                  value={inputAnswer}
                  onChange={(e) => setInputAnswer(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnswer(inputAnswer)}
                  placeholder="اكتب الإجابة هنا..."
                  className="w-full p-5 border-2 border-gray-100 rounded-2xl focus:border-indigo-500 focus:outline-none text-lg text-center font-bold"
                  autoFocus
                />
                <button
                  onClick={() => handleAnswer(inputAnswer)}
                  disabled={!inputAnswer.trim() || !!state.showFeedback}
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg"
                >
                  تأكيد الإجابة
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress Dots */}
        <div className="mt-8 flex flex-wrap gap-1 justify-center opacity-30">
          {questions.map((_, idx) => (
            <div 
              key={idx} 
              className={`w-2 h-2 rounded-full ${idx === state.currentQuestionIndex ? 'bg-indigo-600 scale-150' : idx < state.currentQuestionIndex ? 'bg-green-500' : 'bg-gray-300'}`}
            ></div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default App;
