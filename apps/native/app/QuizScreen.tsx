import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const QUESTIONS_COUNT = 5;
const SECONDS = 3;

type Question = {
  question: string;
  answers: string[];
  correct: number;
};

type LeaderboardEntry = {
  name: string;
  score: number;
};

function shuffle<T>(array: T[]): T[] {
  let currentIndex = array.length,
    randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array;
}

// Decode HTML entities (e.g., &#039; &amp; &quot;)
function decodeHTMLEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(dec))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&apos;/g, "'")
    .replace(/&#x([\da-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/&eacute;/g, "é")
    .replace(/&uuml;/g, "ü")
    .replace(/&ouml;/g, "ö")
    .replace(/&auml;/g, "ä")
    .replace(/&ouml;/g, "ö")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"');
}

const Leaderboard: React.FC<{
  scores: LeaderboardEntry[];
  onRestart: () => void;
}> = ({ scores, onRestart }) => (
  <View style={styles.leaderboard}>
    <Text style={styles.leaderboardTitle}>Leaderboard</Text>
    <View style={styles.tableHeader}>
      <Text style={[styles.tableCell, styles.headerCell]}>Rank</Text>
      <Text style={[styles.tableCell, styles.headerCell]}>Name</Text>
      <Text style={[styles.tableCell, styles.headerCell]}>Score</Text>
    </View>
    {scores.map((score, idx) => {
      let medal = "";
      if (idx === 0) medal = "🥇";
      else if (idx === 1) medal = "🥈";
      else if (idx === 2) medal = "🥉";
      return (
        <View key={idx} style={styles.tableRow}>
          <Text style={styles.tableCell}>{medal ? medal : `#${idx + 1}`}</Text>
          <Text style={styles.tableCell}>{score.name}</Text>
          <Text style={styles.tableCell}>{score.score}</Text>
        </View>
      );
    })}
    <TouchableOpacity style={styles.restartButton} onPress={onRestart}>
      <Text style={styles.restartButtonText}>Start New Game</Text>
    </TouchableOpacity>
  </View>
);

export default function QuizScreen() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<"right" | "wrong" | null>(
    null
  );
  const [waiting, setWaiting] = useState(false);
  const [countdown, setCountdown] = useState<number>(SECONDS);

  const fetchQuestions = () => {
    fetch("https://opentdb.com/api.php?amount=" + QUESTIONS_COUNT)
      .then((res) => res.json())
      .then((data) => {
        const formatted: Question[] = data.results.map((q: any) => {
          const allAnswers = shuffle([
            q.correct_answer,
            ...q.incorrect_answers,
          ]);
          return {
            question: decodeHTMLEntities(q.question),
            answers: allAnswers.map((a: string) => decodeHTMLEntities(a)),
            correct: allAnswers.findIndex(
              (a: string) => a === q.correct_answer
            ),
          };
        });
        setQuestions(formatted);
      })
      .catch(() => setQuestions([]));
  };

  useEffect(() => {
    const savedLeaderboard = JSON.parse(
      globalThis.localStorage?.getItem("leaderboard") || "[]"
    ) as LeaderboardEntry[];
    setLeaderboard(savedLeaderboard);
    setCurrent(0);
    setScore(0);
    setShowLeaderboard(false);
    fetchQuestions();
  }, []);

  const handleRestart = () => {
    setCurrent(0);
    setScore(0);
    setShowLeaderboard(false);
    setSelectedAnswer(null);
    setAnswerResult(null);
    setWaiting(false);
    setCountdown(SECONDS);
    setQuestions([]);
    fetchQuestions();
  };

  const handleAnswer = (answerIdx: number) => {
    if (waiting || selectedAnswer !== null) return;
    setSelectedAnswer(answerIdx);
    const correctIdx = questions[current].correct;
    const isRight = answerIdx === correctIdx;
    setAnswerResult(isRight ? "right" : "wrong");
    setWaiting(true);
    setCountdown(SECONDS);
    if (isRight) setScore(score + 1);
    let seconds = SECONDS;
    const interval = setInterval(() => {
      seconds--;
      setCountdown(seconds);
      if (seconds === 0) {
        clearInterval(interval);
        setSelectedAnswer(null);
        setAnswerResult(null);
        setWaiting(false);
        if (current + 1 < QUESTIONS_COUNT) {
          setCurrent(current + 1);
        } else {
          setShowLeaderboard(true);
          const name = `User${Math.floor(Math.random() * 1000)}`;
          const newLeaderboard = [
            ...leaderboard,
            { name, score: score + (isRight ? 1 : 0) },
          ]
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
          setLeaderboard(newLeaderboard);
          globalThis.localStorage?.setItem(
            "leaderboard",
            JSON.stringify(newLeaderboard)
          );
        }
      }
    }, 1000);
  };

  // return <Leaderboard scores={leaderboard} />;

  if (questions.length === 0) return <Text>Loading...</Text>;

  if (showLeaderboard) {
    return <Leaderboard scores={leaderboard} onRestart={handleRestart} />;
  }

  const q = questions[current];

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{q.question}</Text>
      {q.answers.map((ans, idx) => {
        let answerStyle: any = styles.answer;
        if (selectedAnswer !== null) {
          if (idx === questions[current].correct) {
            answerStyle = [styles.answer, { backgroundColor: "#b6e7a7" }]; // green for correct
          } else if (idx === selectedAnswer) {
            answerStyle = [styles.answer, { backgroundColor: "#f7a7a7" }]; // red for wrong
          }
        }
        return (
          <TouchableOpacity
            key={idx}
            style={answerStyle as any}
            onPress={() => handleAnswer(idx)}
            disabled={selectedAnswer !== null}
          >
            <Text>{ans}</Text>
          </TouchableOpacity>
        );
      })}
      {selectedAnswer !== null && (
        <>
          <Text style={answerResult === "right" ? styles.right : styles.wrong}>
            {answerResult === "right" ? "Correct!" : "Wrong!"}
          </Text>
          {waiting && (
            <Text style={styles.countdown}>Loading... {countdown}</Text>
          )}
        </>
      )}
      <Text style={styles.progress}>
        Question {current + 1} / {QUESTIONS_COUNT}
      </Text>
      <Text style={styles.score}>Score: {score}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  question: { fontSize: 20, marginBottom: 16, textAlign: "center" },
  answer: {
    backgroundColor: "#eee",
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    width: "100%",
  },
  progress: { marginTop: 16, fontSize: 16 },
  score: { marginTop: 8, fontSize: 16 },
  leaderboard: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "90%",
  },
  leaderboardTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 16 },
  leaderboardEntry: {
    fontSize: 18,
    marginVertical: 4,
    alignSelf: "flex-start",
    textAlign: "left",
    width: "90%",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginBottom: 8,
    width: "90%",
  },
  tableRow: { flexDirection: "row", marginBottom: 4, width: "100%" },
  tableCell: { flex: 1, fontSize: 18, paddingVertical: 2, textAlign: "center" },
  headerCell: { fontWeight: "bold", fontSize: 18, color: "#333" },
  right: { color: "green", fontSize: 20, marginTop: 16 },
  wrong: { color: "red", fontSize: 20, marginTop: 16 },
  countdown: { fontSize: 18, marginTop: 8, color: "#555" },
  restartButton: {
    marginTop: 24,
    backgroundColor: "#4a90e2",
    padding: 12,
    borderRadius: 8,
    width: "70%",
    alignItems: "center",
  },
  restartButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
