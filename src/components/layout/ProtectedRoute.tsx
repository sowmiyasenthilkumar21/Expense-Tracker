import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Wallet, LogIn, UserPlus } from 'lucide-react';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse font-medium">Securing session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      setActionLoading(true);

      try {
        if (isLogin) {
          await login(email, password);
        } else {
          if (!name.trim()) {
            throw new Error('Name is required');
          }
          await register(name, email, password);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Authentication failed');
      } finally {
        setActionLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
        {/* App Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">SpendWise</h1>
            <p className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Expense Tracker</p>
          </div>
        </div>

        <Card className="w-full max-w-md border-border/80 shadow-xl bg-card">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold tracking-tight">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {isLogin ? 'Login to manage your personal finances' : 'Start tracking your monthly expenses today'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 border border-destructive/20 font-medium">
                {errorMsg}
              </div>
            )}

            {!isLogin && (
              <Input
                label="Full Name"
                type="text"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="demo@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button type="submit" className="w-full mt-2" isLoading={actionLoading}>
              {isLogin ? (
                <>
                  <LogIn className="h-4 w-4 mr-2" /> Log In
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" /> Sign Up
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm border-t border-border/50 pt-4">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setErrorMsg('');
              }}
              className="text-primary font-semibold hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </button>
          </div>
        </Card>

        {/* Demo Account Indicator */}
        {isLogin && (
          <div className="mt-4 text-xs text-muted-foreground bg-muted border border-border/60 py-2 px-4 rounded-full max-w-sm text-center">
            💡 Tip: Sign up to create a fresh profile or use <span className="font-semibold text-foreground">demo@example.com</span> / <span className="font-semibold text-foreground">password123</span> to load dummy data.
          </div>
        )}
      </div>
    );
  }

  return <>{children}</>;
};
