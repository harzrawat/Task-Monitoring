import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { PushNotificationProvider } from './context/PushNotificationContext';
import { TaskProvider } from './context/TaskContext';
import './styles/index.css';
import './styles/header-animations.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <PushNotificationProvider>
          <NotificationProvider>
            <TaskProvider>
              <App />
            </TaskProvider>
          </NotificationProvider>
        </PushNotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);