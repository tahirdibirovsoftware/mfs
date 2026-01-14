# Microfrontend ToDo App
## Technical Documentation

**Built with Webpack Module Federation and Redux Toolkit**

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Module Federation Configuration](#module-federation-configuration)
5. [Redux State Management](#redux-state-management)
6. [Components](#components)
7. [How to Run](#how-to-run)

---

## Architecture Overview

The application follows a **microfrontend architecture** where independent applications are composed at runtime using Webpack Module Federation.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SHELL APPLICATION (Port 3000)                     │
│                                                                          │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │                         REDUX STORE                               │  │
│   │  ┌─────────────────────────────────────────────────────────────┐ │  │
│   │  │  TodoState {                                                 │ │  │
│   │  │    todos: Todo[]                                             │ │  │
│   │  │    filter: 'all' | 'active' | 'completed'                   │ │  │
│   │  │  }                                                           │ │  │
│   │  └─────────────────────────────────────────────────────────────┘ │  │
│   └──────────────────────────────────────────────────────────────────┘  │
│                                    │                                     │
│                    ┌───────────────┴───────────────┐                    │
│                    ▼                               ▼                    │
│   ┌──────────────────────────┐   ┌──────────────────────────┐          │
│   │   TODO FORM MFE          │   │   TODO LIST MFE          │          │
│   │   (Port 3002)            │   │   (Port 3001)            │          │
│   │                          │   │                          │          │
│   │   • Add new todos        │   │   • Display todos        │          │
│   │   • Dispatch addTodo     │   │   • Toggle completion    │          │
│   │                          │   │   • Delete todos         │          │
│   └──────────────────────────┘   └──────────────────────────┘          │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Flow

```
┌──────────────┐     dispatch(addTodo)    ┌──────────────┐
│  Todo Form   │ ───────────────────────► │    Redux     │
│    MFE       │                          │    Store     │
└──────────────┘                          └──────┬───────┘
                                                 │
                                          state update
                                                 │
                                                 ▼
                                          ┌──────────────┐
                                          │  Todo List   │
                                          │    MFE       │
                                          └──────────────┘
```

---

## Technology Stack

| Component            | Technology                    | Version  |
|---------------------|-------------------------------|----------|
| UI Framework        | React                         | 18.2.0   |
| State Management    | Redux Toolkit                 | 2.0.1    |
| React-Redux Binding | react-redux                   | 9.1.0    |
| Module Federation   | Webpack                       | 5.89.0   |
| Language            | TypeScript                    | 5.3.3    |
| Build Tool          | Webpack CLI                   | 5.1.4    |
| Dev Server          | Webpack Dev Server            | 4.15.1   |

---

## Project Structure

```
mfs/
├── package.json              # Root package with scripts
├── README.md                 # Project documentation
│
├── shell/                    # HOST APPLICATION (Port 3000)
│   ├── package.json
│   ├── tsconfig.json
│   ├── webpack.config.js     # Module Federation Host Config
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.ts          # Entry point
│       ├── bootstrap.tsx     # Async bootstrap
│       ├── App.tsx           # Main component
│       ├── styles.css        # Global styles
│       ├── remotes.d.ts      # Type declarations for remotes
│       └── store/
│           ├── store.ts      # Redux store configuration
│           ├── todoSlice.ts  # Todo reducer and actions
│           └── types.ts      # TypeScript interfaces
│
├── mfe-todo-list/            # TODO LIST MICROFRONTEND (Port 3001)
│   ├── package.json
│   ├── tsconfig.json
│   ├── webpack.config.js     # Module Federation Remote Config
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.ts
│       ├── bootstrap.tsx
│       ├── TodoList.tsx      # Exposed component
│       ├── types.ts
│       └── styles.css
│
└── mfe-todo-form/            # TODO FORM MICROFRONTEND (Port 3002)
    ├── package.json
    ├── tsconfig.json
    ├── webpack.config.js     # Module Federation Remote Config
    ├── public/
    │   └── index.html
    └── src/
        ├── index.ts
        ├── bootstrap.tsx
        ├── TodoForm.tsx      # Exposed component
        └── styles.css
```

---

## Module Federation Configuration

### Shell (Host) Configuration

**File: `shell/webpack.config.js`**

```javascript
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = {
  // ... other config
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        // Remote MFEs loaded at runtime
        todoList: 'todoList@http://localhost:3001/remoteEntry.js',
        todoForm: 'todoForm@http://localhost:3002/remoteEntry.js',
      },
      shared: {
        // Shared dependencies (singletons)
        react: { singleton: true, requiredVersion: '^18.2.0' },
        'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
        'react-redux': { singleton: true, requiredVersion: '^9.1.0' },
        '@reduxjs/toolkit': { singleton: true, requiredVersion: '^2.0.1' },
      },
    }),
  ],
};
```

### Remote (MFE) Configuration

**File: `mfe-todo-list/webpack.config.js`**

```javascript
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = {
  // ... other config
  plugins: [
    new ModuleFederationPlugin({
      name: 'todoList',                    // Unique name
      filename: 'remoteEntry.js',          // Entry file for host
      exposes: {
        './TodoList': './src/TodoList',    // Exposed module
      },
      shared: {
        react: { singleton: true, requiredVersion: '^18.2.0' },
        'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
        'react-redux': { singleton: true, requiredVersion: '^9.1.0' },
        '@reduxjs/toolkit': { singleton: true, requiredVersion: '^2.0.1' },
      },
    }),
  ],
};
```

### Async Bootstrap Pattern

**Why it's needed:** Module Federation requires an async boundary to negotiate shared dependencies.

**File: `shell/src/index.ts`**

```typescript
import('./bootstrap');  // Dynamic import creates async boundary
```

**File: `shell/src/bootstrap.tsx`**

```typescript
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/store';
import App from './App';

const container = document.getElementById('root');
const root = createRoot(container!);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
```

---

## Redux State Management

### State Shape

```typescript
// File: shell/src/store/types.ts

interface Todo {
  id: string;          // Unique identifier (UUID)
  text: string;        // Todo text content
  completed: boolean;  // Completion status
  createdAt: number;   // Timestamp
}

interface TodoState {
  todos: Todo[];
  filter: 'all' | 'active' | 'completed';
}
```

### Redux Slice

**File: `shell/src/store/todoSlice.ts`**

```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Todo, TodoState } from './types';

const initialState: TodoState = {
  todos: [],
  filter: 'all',
};

export const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    addTodo: (state, action: PayloadAction<string>) => {
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        text: action.payload,
        completed: false,
        createdAt: Date.now(),
      };
      state.todos.push(newTodo);
    },
    
    toggleTodo: (state, action: PayloadAction<string>) => {
      const todo = state.todos.find((t) => t.id === action.payload);
      if (todo) {
        todo.completed = !todo.completed;
      }
    },
    
    deleteTodo: (state, action: PayloadAction<string>) => {
      state.todos = state.todos.filter((t) => t.id !== action.payload);
    },
    
    setFilter: (state, action: PayloadAction<'all' | 'active' | 'completed'>) => {
      state.filter = action.payload;
    },
    
    clearCompleted: (state) => {
      state.todos = state.todos.filter((t) => !t.completed);
    },
  },
});

export const { addTodo, toggleTodo, deleteTodo, setFilter, clearCompleted } = todoSlice.actions;
export default todoSlice.reducer;
```

### Store Configuration

**File: `shell/src/store/store.ts`**

```typescript
import { configureStore } from '@reduxjs/toolkit';
import todoReducer from './todoSlice';

export const store = configureStore({
  reducer: {
    todos: todoReducer,
  },
  devTools: true,  // Enable Redux DevTools
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

## Components

### TodoForm Component (mfe-todo-form)

**File: `mfe-todo-form/src/TodoForm.tsx`**

```typescript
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
        <button type="submit" className="todo-submit" disabled={!text.trim()}>
          <span>Add</span>
        </button>
      </div>
    </form>
  );
};

export default TodoForm;
```

### TodoList Component (mfe-todo-list)

**File: `mfe-todo-list/src/TodoList.tsx`**

```typescript
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, Todo } from './types';
import './styles.css';

// Action creators matching the shell's todoSlice
const toggleTodo = (id: string) => ({ type: 'todos/toggleTodo', payload: id });
const deleteTodo = (id: string) => ({ type: 'todos/deleteTodo', payload: id });

const TodoItem: React.FC<{ todo: Todo }> = ({ todo }) => {
  const dispatch = useDispatch();

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <button
        className="todo-checkbox"
        onClick={() => dispatch(toggleTodo(todo.id))}
      >
        {todo.completed && <span>✓</span>}
      </button>
      <div className="todo-content">
        <span className="todo-text">{todo.text}</span>
      </div>
      <button
        className="todo-delete"
        onClick={() => dispatch(deleteTodo(todo.id))}
      >
        ✕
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
        <p>No todos yet. Add one above!</p>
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
```

### Loading Microfrontends in Shell

**File: `shell/src/App.tsx`**

```typescript
import React, { Suspense } from 'react';

// Lazy load microfrontends
const TodoList = React.lazy(() => import('todoList/TodoList'));
const TodoForm = React.lazy(() => import('todoForm/TodoForm'));

const LoadingFallback = () => (
  <div className="loading">
    <span>Loading...</span>
  </div>
);

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>ToDo App</h1>
        <p>Microfrontend Architecture with Redux</p>
      </header>

      <main className="app-main">
        <section className="form-section">
          <Suspense fallback={<LoadingFallback />}>
            <TodoForm />
          </Suspense>
        </section>

        <section className="list-section">
          <Suspense fallback={<LoadingFallback />}>
            <TodoList />
          </Suspense>
        </section>
      </main>
    </div>
  );
}

export default App;
```

---

## How to Run

### Prerequisites

- Node.js (v18+)
- npm (v9+)

### Installation

```bash
# Navigate to project root
cd /home/tahirdibirov/Desktop/Lab/mfs

# Install root dependencies (concurrently)
npm install

# Install all app dependencies
npm run install:all
```

### Start Development Servers

```bash
# Start all three apps concurrently
npm start
```

This starts:
- **Shell** at http://localhost:3000
- **Todo List MFE** at http://localhost:3001
- **Todo Form MFE** at http://localhost:3002

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start all apps concurrently |
| `npm run start:shell` | Start only shell app |
| `npm run start:list` | Start only todo list MFE |
| `npm run start:form` | Start only todo form MFE |
| `npm run install:all` | Install deps for all apps |
| `npm run build:all` | Build all apps for production |

---

## Key Concepts Summary

### Why Microfrontends?

1. **Independent Deployment** - Each MFE can be developed and deployed separately
2. **Team Autonomy** - Different teams can own different MFEs
3. **Technology Flexibility** - Each MFE could use different versions/frameworks
4. **Scalability** - Applications can grow without becoming monolithic

### Why Redux with Module Federation?

1. **Shared State** - Single source of truth across all MFEs
2. **Singleton Pattern** - React-Redux is shared, ensuring one store instance
3. **DevTools** - Easy debugging with Redux DevTools
4. **Predictable** - State changes are traceable and predictable

### Best Practices Used

1. **Async Bootstrap** - Required for Module Federation shared dependencies
2. **Singleton Shared Modules** - Prevents duplicate React instances
3. **Type Declarations** - TypeScript support for remote modules
4. **Lazy Loading** - MFEs are loaded on demand with `React.lazy()`

---

*Generated on January 14, 2026*
