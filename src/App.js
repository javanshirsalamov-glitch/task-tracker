import { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { collection, addDoc, getDocs, updateDoc, doc, deleteDoc, query, where } from 'firebase/firestore';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import Auth from './Auth';
import AdminPanel from './AdminPanel';

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState('user');
  const [userNickname, setUserNickname] = useState('');
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [input, setInput] = useState('');
  const [assignTo, setAssignTo] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', currentUser.email));
        const querySnapshot = await getDocs(q);
        
        let role = 'user';
        let nickname = 'Безымянный';
        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          role = userData.role || 'user';
          nickname = userData.nickname || 'Безымянный';
          setUserRole(role);
          setUserNickname(nickname);
        }
        
        try {
          const usersSnapshot = await getDocs(collection(db, 'users'));
          const loadedUsers = [];
          usersSnapshot.forEach((doc) => {
            loadedUsers.push({ id: doc.id, ...doc.data() });
          });
          setUsers(loadedUsers);

          const tasksSnapshot = await getDocs(collection(db, 'tasks'));
          const loadedTasks = [];
          tasksSnapshot.forEach((doc) => {
            const task = doc.data();
            if (role === 'admin' || task.userId === currentUser.uid || task.assignedTo === nickname) {
              loadedTasks.push({ id: doc.id, ...task });
            }
          });
          setTasks(loadedTasks);
        } catch (error) {
          console.error('Ошибка загрузки:', error);
        }
      } else {
        setTasks([]);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const addTask = async () => {
    if (input.trim() && user) {
      try {
        const docRef = await addDoc(collection(db, 'tasks'), {
          text: input,
          done: false,
          userId: user.uid,
          userEmail: user.email,
          userName: userNickname,
          assignedTo: assignTo || null,
          createdAt: new Date()
        });
        setTasks([...tasks, { 
          id: docRef.id, 
          text: input, 
          done: false, 
          userId: user.uid,
          userEmail: user.email,
          userName: userNickname,
          assignedTo: assignTo || null 
        }]);
        setInput('');
        setAssignTo('');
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

  const reassignTask = async (id, newAssignee) => {
    try {
      await updateDoc(doc(db, 'tasks', id), {
        assignedTo: newAssignee || null
      });
      setTasks(tasks.map(t => 
        t.id === id ? { ...t, assignedTo: newAssignee || null } : t
      ));
    } catch (error) {
      console.error('Ошибка переназначения:', error);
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
    setUserRole('user');
    setUserNickname('');
  };

  if (loading) return <div style={{ padding: '20px' }}>Загрузка...</div>;

  if (!user) {
    return <Auth onSuccess={() => {}} />;
  }

  const completedCount = tasks.filter(t => t.done).length;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px',
          background: 'white',
          padding: '20px',
          borderRadius: '15px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
        }}>
          <div>
            <h1 style={{ 
              margin: '0 0 10px 0',
              fontSize: '28px',
              color: '#333'
            }}>📋 Task Tracker</h1>
            <p style={{ margin: '0', color: '#999', fontSize: '14px' }}>
              {userNickname} • <strong>{userRole}</strong>
            </p>
          </div>
          <button 
            onClick={handleLogout}
            style={{ 
              padding: '10px 20px', 
              background: '#ff6b6b', 
              color: 'white', 
              border: 'none', 
              cursor: 'pointer',
              borderRadius: '8px',
              fontWeight: 'bold',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => e.target.style.background = '#ff5252'}
            onMouseOut={(e) => e.target.style.background = '#ff6b6b'}
          >
            Выход
          </button>
        </div>

        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '15px',
          marginBottom: '20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
        }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTask()}
            placeholder="Введи новый таск..."
            style={{ 
              padding: '12px', 
              width: '100%', 
              fontSize: '16px', 
              boxSizing: 'border-box',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              marginBottom: '10px',
              outline: 'none',
              transition: 'all 0.3s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
          />
          <select
            value={assignTo}
            onChange={(e) => setAssignTo(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '10px',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              fontSize: '16px',
              boxSizing: 'border-box',
              outline: 'none'
            }}
          >
            <option value="">Назначить сотруднику...</option>
            {users.map(u => (
              <option key={u.id} value={u.nickname}>{u.nickname}</option>
            ))}
          </select>
          <button 
            onClick={addTask}
            style={{ 
              width: '100%',
              padding: '12px', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
          >
            ➕ Добавить
          </button>
        </div>

        {tasks.length > 0 && (
          <div style={{
            background: 'white',
            padding: '15px',
            borderRadius: '10px',
            marginBottom: '20px',
            textAlign: 'center',
            fontSize: '14px',
            color: '#666'
          }}>
            Выполнено: <strong>{completedCount}</strong> из <strong>{tasks.length}</strong>
          </div>
        )}

        <div>
          {tasks.length === 0 ? (
            <div style={{
              background: 'white',
              padding: '40px',
              borderRadius: '15px',
              textAlign: 'center',
              color: '#999'
            }}>
              <p style={{ fontSize: '18px' }}>📝 Нет тасков</p>
              <p>Создай первый таск и начни работать!</p>
            </div>
          ) : (
            tasks.map(task => (
              <div 
                key={task.id}
                style={{
                  background: 'white',
                  padding: '15px',
                  marginBottom: '10px',
                  borderRadius: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s',
                  borderLeft: task.done ? '5px solid #4caf50' : '5px solid #667eea',
                  opacity: task.done ? 0.7 : 1
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div
                    onClick={() => toggleTask(task.id)}
                    style={{
                      flex: 1,
                      cursor: 'pointer',
                      textDecoration: task.done ? 'line-through' : 'none',
                      color: task.done ? '#999' : '#333'
                    }}
                  >
                    <span style={{ marginRight: '10px' }}>
                      {task.done ? '✅' : '⭕'}
                    </span>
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
                      cursor: 'pointer',
                      borderRadius: '6px',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#ff5252'}
                    onMouseOut={(e) => e.target.style.background = '#ff6b6b'}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ marginTop: '10px', display: 'flex', gap: '10px', alignItems: 'center', fontSize: '12px' }}>
                  <span style={{ color: '#666' }}>
                    {task.assignedTo ? `Назначено: ${task.assignedTo}` : 'Не назначено'}
                  </span>
                  <select
                    value={task.assignedTo || ''}
                    onChange={(e) => reassignTask(task.id, e.target.value)}
                    style={{
                      padding: '4px',
                      fontSize: '12px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Переназначить...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.nickname}>{u.nickname}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>

        {userRole === 'admin' && <AdminPanel />}
      </div>
    </div>
  );
}

export default App;