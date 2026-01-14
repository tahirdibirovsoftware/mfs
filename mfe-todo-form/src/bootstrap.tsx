import React from 'react';
import { createRoot } from 'react-dom/client';
import TodoForm from './TodoForm';

// Standalone mode for development
const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(
        <React.StrictMode>
            <div style={{ padding: '20px', background: '#1e293b', minHeight: '100vh' }}>
                <h2 style={{ color: '#f1f5f9', marginBottom: '20px' }}>Todo Form (Standalone)</h2>
                <p style={{ color: '#94a3b8' }}>Note: Redux store not available in standalone mode</p>
            </div>
        </React.StrictMode>
    );
}
