export interface Question {
    id: string;
    text: string;
    answers: string[];
    correctIndex: number;
    category?: string;
}

export interface Score {
    id: string;
    name: string;
    score: number;
    total: number;
    timestamp: Date;
}
