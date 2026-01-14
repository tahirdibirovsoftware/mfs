# Microfrontend ToDo App

A ToDo application built with **Webpack Module Federation** for microfrontend architecture and **Redux Toolkit** for shared state management.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Shell App (Port 3000)                     │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                     Redux Store                          │ │
│  │                   (todos, filter)                        │ │
│  └─────────────────────────────────────────────────────────┘ │
│                           │                                  │
│           ┌───────────────┴───────────────┐                 │
│           ▼                               ▼                 │
│  ┌─────────────────┐           ┌─────────────────┐         │
│  │  Todo Form MFE  │           │  Todo List MFE  │         │
│  │   (Port 3002)   │           │   (Port 3001)   │         │
│  └─────────────────┘           └─────────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Install concurrently for running all apps
npm install

# Start all apps (shell + both microfrontends)
npm start
```

Then open http://localhost:3000 in your browser.

## Project Structure

```
mfs/
├── shell/               # Host application (Port 3000)
│   ├── src/
│   │   ├── store/       # Redux store & todoSlice
│   │   ├── App.tsx      # Main app with MFE slots
│   │   └── styles.css   # Global styles
│   └── webpack.config.js
│
├── mfe-todo-list/       # Todo List microfrontend (Port 3001)
│   ├── src/
│   │   └── TodoList.tsx # Displays todos with toggle/delete
│   └── webpack.config.js
│
├── mfe-todo-form/       # Todo Form microfrontend (Port 3002)
│   ├── src/
│   │   └── TodoForm.tsx # Form to add new todos
│   └── webpack.config.js
│
└── package.json         # Root scripts
```

## Features

- ✅ Add new todos
- ✅ Toggle todo completion
- ✅ Delete todos
- ✅ Filter (All / Active / Completed)
- ✅ Clear completed todos
- ✅ Shared Redux state across microfrontends
- ✅ Modern dark theme UI

## Tech Stack

- React 18
- Redux Toolkit
- Webpack 5 Module Federation
- TypeScript
# mfs
