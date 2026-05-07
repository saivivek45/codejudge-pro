import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Problems from './pages/Problems';
import Users from './pages/Users';
import Submissions from './pages/Submissions';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import ErrorBoundary from './components/ErrorBoundary';

const element = React.createElement;

const App = () => element(
  ErrorBoundary,
  null,
  element(
    Routes,
    null,
    element(Route, { path: '/login', element: element(Login) }),
    element(
      Route,
      {
        path: '/',
        element: element(ProtectedRoute, null, element(Layout)),
      },
      element(Route, { index: true, element: element(Navigate, { to: '/dashboard', replace: true }) }),
      element(Route, { path: 'dashboard', element: element(Dashboard) }),
      element(Route, { path: 'problems', element: element(Problems) }),
      element(Route, { path: 'users', element: element(Users) }),
      element(Route, { path: 'submissions', element: element(Submissions) }),
      element(Route, { path: 'analytics', element: element(Analytics) }),
      element(Route, { path: 'settings', element: element(Settings) })
    ),
    element(Route, { path: '*', element: element(Navigate, { to: '/dashboard', replace: true }) })
  )
);

export default App;
