import { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from './firebase';
import { addDoc, collection } from 'firebase/firestore';

function Auth({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (!nickname.trim()) {
          setError('Введи никнейм!');
          setLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await addDoc(collection(db, 'users'), {
          uid: userCredential.user.uid,
          email: email,
          nickname: nickname,
          role: 'user',
          createdAt: new Date()
        });
      }
      onSuccess();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '15px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        maxWidth: '400px',
        width: '100%'
      }}>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: '30px',
          fontSize: '32px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          📋 Task Tracker
        </h1>
        
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          style={{ 
            width: '100%', 
            padding: '12px', 
            marginBottom: '15px', 
            boxSizing: 'border-box',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '16px',
            transition: 'all 0.3s',
            outline: 'none'
          }}
          onFocus={(e) => e.target.style.borderColor = '#667eea'}
          onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
        />

        {!isLogin && (
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Никнейм"
            style={{ 
              width: '100%', 
              padding: '12px', 
              marginBottom: '15px', 
              boxSizing: 'border-box',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              fontSize: '16px',
              transition: 'all 0.3s',
              outline: 'none'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
          />
        )}
        
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Пароль"
          style={{ 
            width: '100%', 
            padding: '12px', 
            marginBottom: '20px', 
            boxSizing: 'border-box',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '16px',
            transition: 'all 0.3s',
            outline: 'none'
          }}
          onFocus={(e) => e.target.style.borderColor = '#667eea'}
          onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
        />

        <button
          onClick={handleAuth}
          disabled={loading}
          style={{ 
            width: '100%', 
            padding: '12px', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            marginBottom: '15px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            transition: 'all 0.3s',
            opacity: loading ? 0.7 : 1
          }}
          onMouseOver={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
        >
          {loading ? 'Загрузка...' : isLogin ? 'Вход' : 'Регистрация'}
        </button>

        <button
          onClick={() => {
            setIsLogin(!isLogin);
            setNickname('');
            setError('');
          }}
          style={{ 
            width: '100%', 
            padding: '12px', 
            cursor: 'pointer', 
            background: '#f5f5f5',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            transition: 'all 0.3s'
          }}
          onMouseOver={(e) => e.target.style.background = '#ebebeb'}
          onMouseOut={(e) => e.target.style.background = '#f5f5f5'}
        >
          {isLogin ? 'Нет аккаунта? Регистрация' : 'Есть аккаунт? Вход'}
        </button>

        {error && <p style={{ 
          color: '#d32f2f', 
          marginTop: '15px', 
          textAlign: 'center',
          fontSize: '14px'
        }}>{error}</p>}
      </div>
    </div>
  );
}

export default Auth;