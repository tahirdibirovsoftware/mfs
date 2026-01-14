import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import './styles.css';

// Action creator matching the shell's todoSlice
const addTodo = (text: string) => ({ type: 'todos/addTodo', payload: text });

const TodoForm: React.FC = () => {
    const [text, setText] = useState('');
    const dispatch = useDispatch();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedText = text.trim();
        if (trimmedText) {
            dispatch(addTodo(trimmedText));
            setText('');
        }
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <div className="input-wrapper">
                <input
                    type="text"
                    className="todo-input"
                    placeholder="What needs to be done?"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    autoFocus
                />
                <button
                    type="submit"
                    className="todo-submit"
                    disabled={!text.trim()}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span>Add</span>
                </button>
            </div>
        </form>
    );
};

export default TodoForm;
