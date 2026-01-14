import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, Todo } from './types';
import './styles.css';

// Action creators matching the shell's todoSlice
const toggleTodo = (id: string) => ({ type: 'todos/toggleTodo', payload: id });
const deleteTodo = (id: string) => ({ type: 'todos/deleteTodo', payload: id });

const TodoItem: React.FC<{ todo: Todo }> = ({ todo }) => {
    const dispatch = useDispatch();

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <button
                className="todo-checkbox"
                onClick={() => dispatch(toggleTodo(todo.id))}
                aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
            >
                {todo.completed && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                )}
            </button>
            <div className="todo-content">
                <span className="todo-text">{todo.text}</span>
                <span className="todo-date">{formatDate(todo.createdAt)}</span>
            </div>
            <button
                className="todo-delete"
                onClick={() => dispatch(deleteTodo(todo.id))}
                aria-label="Delete todo"
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
            </button>
        </div>
    );
};

const TodoList: React.FC = () => {
    const { todos, filter } = useSelector((state: RootState) => state.todos);

    const filteredTodos = todos.filter((todo) => {
        if (filter === 'active') return !todo.completed;
        if (filter === 'completed') return todo.completed;
        return true;
    });

    if (filteredTodos.length === 0) {
        return (
            <div className="todo-empty">
                <div className="empty-icon">📝</div>
                <p className="empty-text">
                    {filter === 'all'
                        ? 'No todos yet. Add one above!'
                        : filter === 'active'
                            ? 'No active todos'
                            : 'No completed todos'}
                </p>
            </div>
        );
    }

    return (
        <div className="todo-list">
            {filteredTodos.map((todo) => (
                <TodoItem key={todo.id} todo={todo} />
            ))}
        </div>
    );
};

export default TodoList;
