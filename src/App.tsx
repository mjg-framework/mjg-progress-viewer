import { BrowserRouter, Routes } from 'react-router';
import './App.css'
import { MigrationProgressProvider } from './contexts/migration_progress_provider';
import { Route } from 'react-router';
import { lazy } from 'react';

const HomePage = lazy(() => import('./pages/home'));

function App() {
  return <>
    <BrowserRouter>
      <MigrationProgressProvider>
        <Routes>
          <Route path='/' element={<HomePage />} />
        </Routes>
      </MigrationProgressProvider>
    </BrowserRouter>
  </>;
}

export default App
