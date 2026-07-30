import { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { collection, addDoc, getDocs, updateDoc, doc, deleteDoc, query, where } from 'firebase/firestore';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import Auth from './Auth';

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  // Проверяем авторизацию
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        loadTasks(currentUser.uid);
      } else {
        setTasks([]);
      }
    });
    return unsubscribe;
  }, []);

  const loadTasks = async (userId) => {
    try {
      const q = query(collection(db, 'tasks'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      const loadedTasks = [];
      querySnapshot.forEach((doc) => {
        loadedTasks.push({ id: doc.id, ...doc.data() });
      });
      setTasks(loadedTasks);
    } catch (error) {
      console.error('Ошибка загрузки:', error);
    }
  };

  const addTask = async () => {
    if (input.trim() && user) {
      try {
        const docRef = await addDoc(collection(db, 'tasks'), {
          text: input,
          done: false,
          userId: user.uid,
          createdAt: new Date()
        });
        setTasks([...tasks, { id: docRef.id, text: input, done: false }]);
        setInput('');
      } catch (error) {
        console.error('Ошибка добавления:', error);
      }
    }
  };

  const toggleTask = async (id) => {
    const task = tasks.find(t => t.id === id);
    try {
      await updateDoc(doc(db, 'tasks', id), {
        done: !task.done
      });
      setTasks(tasks.map(t => 
        t.id === id ? { ...t, done: !t.done } : t
      ));
    } catch (error) {
      console.error('Ошибка обновления:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Ошибка удаления:', error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (loading) return <div style={{ padding: '20px' }}>Загрузка...</div>;

  // Если не авторизован — показываем экран входа
  if (!user) {
    return <Auth onSuccess={() => {}} />;
  }

  // Если авторизован — показываем task tracker
  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>📋 Task Tracker</h1>
        <button 
          onClick={handleLogout}
          style={{ padding: '10px 15px', background: '#ff6b6b', color: 'white', border: 'none', cursor: 'pointer' }}
        >
          Выход
        </button>
      </div>

      <p style={{ color: '#666', marginBottom: '20px' }}>Email: {user.email}</p>
      
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          placeholder="Введи новый таск..."
          style={{ padding: '10px', width: '100%', fontSize: '16px', boxSizing: 'border-box' }}
        />
        <button 
          onClick={addTask}
          style={{ padding: '10px 20px', marginTop: '10px', cursor: 'pointer' }}
        >
          Добавить
        </button>
      </div>

      <div>
        {tasks.length === 0 ? (
          <p style={{ color: '#999' }}>Нет тасков. Создай первый!</p>
        ) : (
          tasks.map(task => (
            <div 
              key={task.id}
              style={{
                padding: '10px',
                margin: '5px 0',
                background: task.done ? '#e8f5e9' : '#fff',
                border: '1px solid #ddd',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div
                onClick={() => toggleTask(task.id)}
                style={{
                  flex: 1,
                  cursor: 'pointer',
                  textDecoration: task.done ? 'line-through' : 'none'
                }}
              >
                {task.text}
              </div>
              <button
                onClick={() => deleteTask(task.id)}
                style={{
                  padding: '5px 10px',
                  marginLeft: '10px',
                  background: '#ff6b6b',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
