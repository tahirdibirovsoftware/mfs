export interface Todo {
    id: string;
    text: string;
    completed: boolean;
    createdAt: number;
}

export interface TodoState {
    todos: Todo[];
    filter: 'all' | 'active' | 'completed';
}

export interface RootState {
    todos: TodoState;
}
