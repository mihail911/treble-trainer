import { useState, useEffect, useCallback } from "react";
import { RotateCcw, Guitar } from "lucide-react";

const NOTES = [
  { name: 'E3', letter: 'E', y: 125 },
  { name: 'F3', letter: 'F', y: 120 },
  { name: 'G3', letter: 'G', y: 115 },
  { name: 'A3', letter: 'A', y: 110 },
  { name: 'B3', letter: 'B', y: 105 },
  { name: 'C4', letter: 'C', y: 100 },
  { name: 'D4', letter: 'D', y: 95 },
  { name: 'E4', letter: 'E', y: 90 },
  { name: 'F4', letter: 'F', y: 85 },
  { name: 'G4', letter: 'G', y: 80 },
  { name: 'A4', letter: 'A', y: 75 },
  { name: 'B4', letter: 'B', y: 70 },
  { name: 'C5', letter: 'C', y: 65 },
  { name: 'D5', letter: 'D', y: 60 },
  { name: 'E5', letter: 'E', y: 55 },
  { name: 'F5', letter: 'F', y: 50 },
  { name: 'G5', letter: 'G', y: 45 },
  { name: 'A5', letter: 'A', y: 40 },
  { name: 'B5', letter: 'B', y: 35 },
  { name: 'C6', letter: 'C', y: 30 },
  { name: 'D6', letter: 'D', y: 25 },
  { name: 'E6', letter: 'E', y: 20 },
];

const RANGES = {
  full:    { label: 'Full (E3–E6)',  filter: () => true },
  inStaff: { label: 'On staff',       filter: n => n.y >= 50 && n.y <= 90 },
  below:   { label: 'Below staff',    filter: n => n.y > 90 },
  above:   { label: 'Above staff',    filter: n => n.y < 50 },
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

function pickRandom(pool, exclude) {
  if (pool.length <= 1) return pool[0];
  let next;
  do {
    next = pool[Math.floor(Math.random() * pool.length)];
  } while (exclude && next.name === exclude.name);
  return next;
}

export default function App() {
  const [range, setRange] = useState('full');
  const [currentNote, setCurrentNote] = useState(() =>
    NOTES[Math.floor(Math.random() * NOTES.length)]
  );
  const [answer, setAnswer] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [misses, setMisses] = useState({});
  const [locked, setLocked] = useState(false);

  const pickNote = useCallback((rangeOverride) => {
    const r = rangeOverride || range;
    const pool = NOTES.filter(RANGES[r].filter);
    setCurrentNote(prev => pickRandom(pool, prev));
    setAnswer(null);
    setLocked(false);
  }, [range]);

  useEffect(() => {
    pickNote(range);
  }, [range]);

  const handleAnswer = useCallback((letter) => {
    setLocked(prevLocked => {
      if (prevLocked) return prevLocked;
      setCurrentNote(note => {
        if (!note) return note;
        const isCorrect = letter === note.letter;
        if (isCorrect) {
          setAnswer('correct');
          setScore(s => ({ correct: s.correct + 1, total: s.total + 1 }));
          setStreak(s => {
            const ns = s + 1;
            setBestStreak(b => Math.max(b, ns));
            return ns;
          });
          setTimeout(() => pickNote(), 650);
        } else {
          setAnswer({ type: 'wrong', given: letter });
          setScore(s => ({ correct: s.correct, total: s.total + 1 }));
          setStreak(0);
          setMisses(m => ({ ...m, [note.name]: (m[note.name] || 0) + 1 }));
          setTimeout(() => pickNote(), 1400);
        }
        return note;
      });
      return true;
    });
  }, [pickNote]);

  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.toUpperCase();
      if (LETTERS.includes(key)) {
        handleAnswer(key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAnswer]);

  const reset = () => {
    setScore({ correct: 0, total: 0 });
    setStreak(0);
    setBestStreak(0);
    setMisses({});
    pickNote();
  };

  const accuracy = score.total === 0 ? 0 : Math.round(100 * score.correct / score.total);
  const sortedMisses = Object.entries(misses).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50 to-orange-50 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        <header className="mb-5 text-center">
          <div className="inline-flex items-center gap-2 text-stone-800">
            <Guitar size={28} className="text-amber-700" />
            <h1 className="text-2xl sm:text-3xl font-bold">Treble Clef Trainer</h1>
          </div>
          <p className="text-stone-600 mt-1 text-sm">Reading practice for guitar</p>
        </header>

        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mb-4 border border-stone-200">
          <div className="flex justify-center">
            <Staff note={currentNote} answerState={answer} />
          </div>
          <div className="h-10 flex items-center justify-center mt-1">
            {answer === 'correct' && (
              <div className="text-green-600 font-semibold text-lg">✓ Correct</div>
            )}
            {answer && answer.type === 'wrong' && (
              <div className="text-red-600 font-semibold text-base sm:text-lg">
                ✗ It was {currentNote.letter} <span className="text-stone-500 font-normal ml-1">({currentNote.name})</span>
              </div>
            )}
            {!answer && (
              <div className="text-stone-400 text-sm">What note is this?</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-4">
          {LETTERS.map(letter => {
            const isWrongChoice = answer && answer.type === 'wrong' && answer.given === letter;
            const isCorrectAnswer = answer && currentNote && currentNote.letter === letter &&
              (answer === 'correct' || answer.type === 'wrong');
            let cls = 'bg-white border-2 border-stone-300 text-stone-700 hover:border-amber-500 hover:bg-amber-50';
            if (isWrongChoice) cls = 'bg-red-500 text-white border-2 border-red-500';
            else if (isCorrectAnswer) cls = 'bg-green-500 text-white border-2 border-green-500';
            return (
              <button
                key={letter}
                onClick={() => handleAnswer(letter)}
                disabled={locked}
                className={`py-4 sm:py-5 rounded-xl text-xl sm:text-2xl font-bold transition-all shadow-sm ${cls} ${locked ? 'cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          <StatBox label="Score" value={`${score.correct}/${score.total}`} />
          <StatBox label="Accuracy" value={`${accuracy}%`} />
          <StatBox label="Streak" value={streak} />
          <StatBox label="Best" value={bestStreak} />
        </div>

        <div className="bg-white rounded-2xl shadow-md p-4 mb-4 border border-stone-200">
          <h3 className="font-semibold text-stone-700 mb-2 text-xs uppercase tracking-wider">Note Range</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.entries(RANGES).map(([key, { label }]) => (
              <button
                key={key}
                onClick={() => setRange(key)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  range === key
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-4 mb-4 border border-stone-200">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-stone-700 text-xs uppercase tracking-wider">
              {sortedMisses.length > 0 ? 'Top Misses' : 'No misses yet'}
            </h3>
            <button
              onClick={reset}
              className="text-xs text-stone-500 hover:text-stone-800 flex items-center gap-1 px-2 py-1 rounded hover:bg-stone-100"
            >
              <RotateCcw size={12} /> Reset stats
            </button>
          </div>
          {sortedMisses.length > 0 && (
            <div className="space-y-1">
              {sortedMisses.map(([name, count]) => (
                <div key={name} className="flex justify-between items-center text-sm">
                  <span className="font-mono text-stone-700 font-medium">{name}</span>
                  <span className="text-stone-500">{count} {count === 1 ? 'miss' : 'misses'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-stone-500 text-xs">
          Tip: press keys A–G for faster practice. Guitar notation is written one octave above sounding pitch — low E open string = E3, high E open = E5.
        </p>
      </div>
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-3 border border-stone-200 text-center">
      <div className="text-[10px] sm:text-xs text-stone-500 uppercase tracking-wider">{label}</div>
      <div className="text-lg sm:text-xl font-bold text-stone-800 mt-0.5">{value}</div>
    </div>
  );
}

function Staff({ note, answerState }) {
  if (!note) return null;

  const ledgerLines = [];
  if (note.y >= 100) {
    for (let ly = 100; ly <= Math.floor(note.y / 10) * 10; ly += 10) {
      ledgerLines.push(ly);
    }
  }
  if (note.y <= 40) {
    for (let ly = 40; ly >= Math.ceil(note.y / 10) * 10; ly -= 10) {
      ledgerLines.push(ly);
    }
  }

  const noteColor =
    answerState === 'correct' ? '#16a34a' :
    (answerState && answerState.type === 'wrong') ? '#dc2626' :
    '#1c1917';

  const stemUp = note.y > 70;
  const noteX = 180;
  const stemX = stemUp ? noteX + 7.5 : noteX - 7.5;
  const stemY1 = note.y;
  const stemY2 = stemUp ? note.y - 35 : note.y + 35;

  return (
    <svg viewBox="0 0 280 150" className="w-full max-w-md" style={{ height: 'auto' }}>
      {[50, 60, 70, 80, 90].map(y => (
        <line key={y} x1="15" y1={y} x2="270" y2={y} stroke="#44403c" strokeWidth="1.2" />
      ))}
      <text x="22" y="100" fontSize="78" fontFamily="'Bravura', 'Noto Music', 'Times New Roman', serif" fill="#1c1917">𝄞</text>
      {ledgerLines.map(ly => (
        <line key={ly} x1={noteX - 14} y1={ly} x2={noteX + 14} y2={ly} stroke="#44403c" strokeWidth="1.2" />
      ))}
      <ellipse
        cx={noteX}
        cy={note.y}
        rx="8.5"
        ry="6"
        fill={noteColor}
        transform={`rotate(-22 ${noteX} ${note.y})`}
      />
      <line x1={stemX} y1={stemY1} x2={stemX} y2={stemY2} stroke={noteColor} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
