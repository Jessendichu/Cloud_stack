import React from 'react';
import { useAuth } from './hooks/useAuth';
import { AuthPage } from './components/AuthPage';
import { FileHub } from './components/FileHub';
import { LoadingSpinner } from './components/LoadingSpinner';

function App() {
  const auth = useAuth();
  const { user, loading, signOut } = auth;

  if (loading && !user) { // Show full-screen loader only on initial load
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <LoadingSpinner className="w-12 h-12" />
      </div>
    );
  }

  return (
    <>
      {user ? (
        <FileHub user={user} onSignOut={signOut} />
      ) : (
        <AuthPage {...auth} />
      )}
    </>
  );
}

export default App;
