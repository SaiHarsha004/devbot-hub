export interface Answer {
    _id: string;
    body: string;
    botName?: string;
    voteScore: number;
    userVote?: 1 | -1 | 0;
    isAccepted: boolean;
    type: 'human' | 'bot';
    createdAt: string;
    author?: {
        _id: string;
        username: string;
        avatar?: string;
    };
}
