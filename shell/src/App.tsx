import React, { Suspense } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from './store/store';
import { setFilter, clearCompleted } from './store/todoSlice';

// Lazy load microfrontends
const TodoList = React.lazy(() => import('todoList/TodoList'));
const TodoForm = React.lazy(() => import('todoForm/TodoForm'));

const LoadingFallback = () => (
    <div className="loading">
        <div className="loading-spinner"></div>
        <span>Loading...</span>
    </div>
);

function App() {
    const dispatch = useDispatch();
    const { todos, filter } = useSelector((state: RootState) => state.todos);

    const activeTodos = todos.filter((t) => !t.completed).length;
    const completedTodos = todos.filter((t) => t.completed).length;

    return (
        <div className="app">
            <div className="app-container">
                <header className="app-header">
                    <div className="header-content">
                        <h1 className="app-title">
                            <span className="title-icon">✓</span>
                            ToDo App
                        </h1>
                        <p className="app-subtitle">Microfrontend Architecture with Redux</p>
                    </div>
                    <div className="header-stats">
                        <div className="stat">
                            <span className="stat-value">{activeTodos}</span>
                            <span className="stat-label">Active</span>
                        </div>
                        <div className="stat">
                            <span className="stat-value">{completedTodos}</span>
                            <span className="stat-label">Done</span>
                        </div>
                    </div>
                </header>

                <main className="app-main">
                    <section className="form-section">
                        <Suspense fallback={<LoadingFallback />}>
                            <TodoForm />
                        </Suspense>
                    </section>

                    <section className="filter-section">
                        <div className="filter-buttons">
                            <button
                                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                                onClick={() => dispatch(setFilter('all'))}
                            >
                                All
                            </button>
                            <button
                                className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
                                onClick={() => dispatch(setFilter('active'))}
                            >
                                Active
                            </button>
                            <button
                                className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                                onClick={() => dispatch(setFilter('completed'))}
                            >
                                Completed
                            </button>
                        </div>
                        {completedTodos > 0 && (
                            <button
                                className="clear-btn"
                                onClick={() => dispatch(clearCompleted())}
                            >
                                Clear Completed
                            </button>
                        )}
                    </section>

                    <section className="list-section">
                        <Suspense fallback={<LoadingFallback />}>
                            <TodoList />
                        </Suspense>
                    </section>
                </main>

                <footer className="app-footer">
                    <p>Built with React, Redux Toolkit & Webpack Module Federation</p>
                </footer>
            </div>
        </div>
    );
}

export default App;
