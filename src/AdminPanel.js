import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, getDocs, updateDoc, doc, addDoc, query, where } from 'firebase/firestore';

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [newNickname, setNewNickname] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const loadedUsers = [];
      querySnapshot.forEach((doc) => {
        loadedUsers.push({ id: doc.id, ...doc.data() });
      });
      setUsers(loadedUsers);
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      setLoading(false);
    }
  };

  const createUser = async () => {
    if (!newEmail.trim()) {
      setMessage('Введи email!');
      return;
    }
    if (!newNickname.trim()) {
      setMessage('Введи никнейм!');
      return;
    }

    const q = query(collection(db, 'users'), where('email', '==', newEmail));
    const existing = await getDocs(q);
    if (!existing.empty) {
      setMessage('Такой пользователь уже существует!');
      return;
    }

    setCreating(true);
    try {
      await addDoc(collection(db, 'users'), {
        email: newEmail,
        nickname: newNickname,
        role: newRole,
        createdAt: new Date()
      });
      setMessage('✅ Пользователь создан!');
      setNewEmail('');
      setNewNickname('');
      setNewRole('user');
      loadUsers();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('❌ Ошибка: ' + error.message);
    }
    setCreating(false);
  };

  const changeRole = async (userId, newRole) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
      setUsers(users.map(u => 
        u.id === userId ? { ...u, role: newRole } : u
      ));
    } catch (error) {
      console.error('Ошибка обновления роли:', error);
    }
  };

  const changeNickname = async (userId, newNickname) => {
    if (!newNickname.trim()) {
      alert('Никнейм не может быть пустым!');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', userId), {
        nickname: newNickname
      });
      setUsers(users.map(u => 
        u.id === userId ? { ...u, nickname: newNickname } : u
      ));
    } catch (error) {
      console.error('Ошибка обновления никнейма:', error);
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div style={{
      background: 'white',
      padding: '20px',
      borderRadius: '15px',
      marginTop: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    }}>
      <h2 style={{ marginTop: '0' }}>👥 Управление пользователями</h2>
      
      <div style={{
        background: '#f5f5f5',
        padding: '15px',
        borderRadius: '10px',
        marginBottom: '20px'
      }}>
        <h3 style={{ marginTop: '0', fontSize: '16px' }}>➕ Добавить сотрудника</h3>
        
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="Email сотрудника"
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            boxSizing: 'border-box',
            border: '1px solid #ddd',
            borderRadius: '6px'
          }}
        />

        <input
          type="text"
          value={newNickname}
          onChange={(e) => setNewNickname(e.target.value)}
          placeholder="Никнейм"
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            boxSizing: 'border-box',
            border: '1px solid #ddd',
            borderRadius: '6px'
          }}
        />

        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            boxSizing: 'border-box',
            border: '1px solid #ddd',
            borderRadius: '6px'
          }}
        >
          <option value="user">Пользователь</option>
          <option value="manager">Менеджер</option>
          <option value="admin">Администратор</option>
        </select>

        <button
          onClick={createUser}
          disabled={creating}
          style={{
            width: '100%',
            padding: '10px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: creating ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            opacity: creating ? 0.7 : 1
          }}
        >
          {creating ? 'Создаю...' : 'Создать'}
        </button>

        {message && <p style={{ marginTop: '10px', fontSize: '14px', color: message.includes('✅') ? '#4caf50' : '#d32f2f' }}>
          {message}
        </p>}
      </div>

      <h3 style={{ fontSize: '16px', marginTop: '20px' }}>Все сотрудники</h3>
      
      {users.length === 0 ? (
        <p>Пока нет пользователей</p>
      ) : (
        <div>
          {users.map(user => (
            <div 
              key={user.id}
              style={{
                padding: '15px',
                background: '#f5f5f5',
                marginBottom: '10px',
                borderRadius: '8px'
              }}
            >
              <div style={{ marginBottom: '10px' }}>
                <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>
                  Никнейм: 
                  <input
                    type="text"
                    value={user.nickname || ''}
                    onChange={(e) => changeNickname(user.id, e.target.value)}
                    onBlur={(e) => changeNickname(user.id, e.target.value)}
                    style={{
                      marginLeft: '10px',
                      padding: '5px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      width: '150px'
                    }}
                  />
                </p>
                <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '14px' }}>
                  Email: {user.email}
                </p>
                <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                  Роль: 
                  <select
                    value={user.role || 'user'}
                    onChange={(e) => changeRole(user.id, e.target.value)}
                    style={{
                      marginLeft: '10px',
                      padding: '5px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="user">Пользователь</option>
                    <option value="manager">Менеджер</option>
                    <option value="admin">Администратор</option>
                  </select>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;