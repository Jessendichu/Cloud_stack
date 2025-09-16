import React, { useState } from 'react';
import { GoogleIcon } from './icons/GoogleIcon';
import { LoadingSpinner } from './LoadingSpinner';
import { User } from '../types';

interface AuthPageProps {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (user: User) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  checkUserExists: (email: string) => Promise<{ exists: boolean; question?: string }>;
  verifySecretAnswer: (email: string, answer: string) => Promise<boolean>;
  resetPassword: (email: string, newPassword: string) => Promise<void>;
  loading: boolean;
}

type AuthView = 'signIn' | 'signUp' | 'forgotPassword';

export const AuthPage: React.FC<AuthPageProps> = ({ 
  signIn, 
  signUp,
  signInWithGoogle,
  checkUserExists,
  verifySecretAnswer,
  resetPassword,
  loading 
}) => {
  const [view, setView] = useState<AuthView>('signIn');
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secretQuestion, setSecretQuestion] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  
  // Forgot Password state
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [retrievedQuestion, setRetrievedQuestion] = useState('');

  const handleAuthAction = async (action: Promise<void>) => {
    setError(null);
    try {
      await action;
    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred.');
    }
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    handleAuthAction(signIn(email, password));
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!secretQuestion.trim() || !secretAnswer.trim()) {
        setError('Secret question and answer are required.');
        return;
    }
    handleAuthAction(signUp({ email, password, secretQuestion, secretAnswer }));
  };
  
  // --- Forgot Password Handlers ---
  const handleForgotPasswordStep1 = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      if (!resetEmail) {
          setError("Please enter an email address.");
          return;
      }
      const result = await checkUserExists(resetEmail);
      if (result.exists && result.question) {
          setRetrievedQuestion(result.question);
          setResetStep(2);
      } else {
          setError("No account found with that email, or no recovery question is set.");
      }
  };

  const handleForgotPasswordStep2 = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      const isCorrect = await verifySecretAnswer(resetEmail, secretAnswer);
      if (isCorrect) {
          setResetStep(3);
          // Clear sensitive fields
          setSecretAnswer('');
      } else {
          setError("The answer to your secret question is incorrect.");
      }
  };

  const handleForgotPasswordStep3 = async (e: React.FormEvent) => {
      e.preventDefault();
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setError(null);
      try {
        await resetPassword(resetEmail, password);
        // On success, switch to sign-in view with a success message (or auto-sign-in)
        setView('signIn');
        setEmail(resetEmail);
        setPassword('');
        setConfirmPassword('');
        // TODO: A success toast would be better here.
        alert('Password has been reset successfully. Please sign in.');
      } catch (e: any) {
        setError(e.message || 'An unexpected error occurred.');
      }
  };


  const renderSignIn = () => (
    <form onSubmit={handleSignIn}>
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-300 disabled:bg-blue-800 disabled:cursor-not-allowed">
        {loading ? <LoadingSpinner className="w-6 h-6 mx-auto"/> : 'Sign In'}
      </button>
      <p className="text-sm text-gray-400 mt-4">
        <button type="button" onClick={() => { setView('forgotPassword'); setResetStep(1); setError(null); }} className="hover:underline text-blue-400">Forgot Password?</button>
      </p>
    </form>
  );

  const renderSignUp = () => (
    <form onSubmit={handleSignUp}>
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <p className="text-sm text-gray-400 mb-2 text-left">Security Question for Password Recovery:</p>
      <input type="text" placeholder="e.g., What is your mother's maiden name?" value={secretQuestion} onChange={e => setSecretQuestion(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input type="text" placeholder="Secret Answer" value={secretAnswer} onChange={e => setSecretAnswer(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-300 disabled:bg-blue-800 disabled:cursor-not-allowed">
        {loading ? <LoadingSpinner className="w-6 h-6 mx-auto"/> : 'Sign Up'}
      </button>
    </form>
  );

  const renderForgotPassword = () => {
      if (resetStep === 1) {
          return (
            <form onSubmit={handleForgotPasswordStep1}>
                <p className="text-gray-400 mb-4 text-sm">Enter your email to start password recovery.</p>
                <input type="email" placeholder="Email" value={resetEmail} onChange={e => setResetEmail(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                    {loading ? <LoadingSpinner className="w-6 h-6 mx-auto"/> : 'Continue'}
                </button>
            </form>
          );
      }
      if (resetStep === 2) {
          return (
            <form onSubmit={handleForgotPasswordStep2}>
                <p className="text-gray-400 mb-2 text-sm text-left">Your security question:</p>
                <p className="text-white mb-4 bg-gray-700 p-2 rounded text-left text-sm">{retrievedQuestion}</p>
                <input type="text" placeholder="Your Answer" value={secretAnswer} onChange={e => setSecretAnswer(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus/>
                <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                    {loading ? <LoadingSpinner className="w-6 h-6 mx-auto"/> : 'Verify Answer'}
                </button>
            </form>
          );
      }
      if (resetStep === 3) {
          return (
            <form onSubmit={handleForgotPasswordStep3}>
                <p className="text-gray-400 mb-4 text-sm">Verification successful. Please enter a new password.</p>
                <input type="password" placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus/>
                <input type="password" placeholder="Confirm New Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 mb-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                    {loading ? <LoadingSpinner className="w-6 h-6 mx-auto"/> : 'Reset Password'}
                </button>
            </form>
          );
      }
      return null;
  };

  const renderContent = () => {
      switch(view) {
        case 'signIn': return renderSignIn();
        case 'signUp': return renderSignUp();
        case 'forgotPassword': return renderForgotPassword();
        default: return renderSignIn();
      }
  };

  const getTitle = () => {
      switch(view) {
          case 'signIn': return 'Sign In';
          case 'signUp': return 'Create Account';
          case 'forgotPassword': return 'Reset Password';
      }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-xl p-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-500" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"></path></svg>
             <h1 className="text-4xl font-bold text-white">
                 Charity File Hub
             </h1>
         </div>
        
        <h2 className="text-2xl font-semibold text-gray-300 mb-6">{getTitle()}</h2>

        {error && <p className="bg-red-900/50 text-red-300 text-sm p-3 rounded-md mb-4">{error}</p>}

        {renderContent()}

        {view !== 'forgotPassword' && (
            <>
                <div className="flex items-center my-6">
                    <hr className="flex-grow border-gray-600" />
                    <span className="mx-4 text-gray-500 text-sm">OR</span>
                    <hr className="flex-grow border-gray-600" />
                </div>

                <button
                    onClick={() => handleAuthAction(signInWithGoogle())}
                    disabled={loading}
                    className="w-full bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-3 hover:bg-gray-200 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-50"
                >
                    <GoogleIcon className="w-6 h-6" />
                    Sign in with Google
                </button>
            </>
        )}

        <div className="mt-6 text-sm">
            {view === 'signIn' && (
                <p className="text-gray-400">
                    Don't have an account?{' '}
                    <button onClick={() => { setView('signUp'); setError(null); }} className="font-semibold text-blue-400 hover:underline">Sign Up</button>
                </p>
            )}
             {(view === 'signUp' || view === 'forgotPassword') && (
                <p className="text-gray-400">
                    Already have an account?{' '}
                    <button onClick={() => { setView('signIn'); setError(null); }} className="font-semibold text-blue-400 hover:underline">Sign In</button>
                </p>
            )}
        </div>
      </div>
    </div>
  );
};
