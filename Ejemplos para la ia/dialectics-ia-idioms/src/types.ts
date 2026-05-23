export interface UserStats {
  xp: number;
  level: number;
  wordsLearned: number;
  lessonsCompleted: number;
  streak: number;
  lastVisit: number;
  dailyWordsGoal: number;
  dailyLessonsGoal: number;
  history: {
    [date: string]: {
      words: number;
      lessons: number;
      xp: number;
    };
  };
}

export interface UserLesson {
  uid: string;
  topic: string;
  timestamp: number;
  score: number;
}
