import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import StyledInput from '../components/StyledInput';
import ActionButton from '../components/ActionButton';
import { LogIn, Mail, Lock } from 'lucide-react';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, authError, authLoading } = useAppContext();

  const handleLogin = (e) => {
    e.preventDefault();
    login(email, password);
  };

  return (
    <div className="flex items-center justify-center h-screen w-screen bg-background">
      <div className="w-full max-w-md animate-fade-in">
        <form
          onSubmit={handleLogin}
          className="glass-pane rounded-2xl shadow-2xl p-8 space-y-6"
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary">Вхід в систему</h1>
            <p className="text-text-secondary">Увійдіть, щоб продовжити роботу</p>
          </div>

          {authError && (
            <div className="bg-danger/20 text-danger p-3 rounded-lg text-center">
              {authError}
            </div>
          )}

          <StyledInput
            label="Email"
            id="email"
            type="email"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="your@email.com"
          />
          <StyledInput
            label="Пароль"
            id="password"
            type="password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />

          <ActionButton
            type="submit"
            text="Увійти"
            icon={LogIn}
            variant="primary"
            isLoading={authLoading}
            className="w-full"
          />
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
