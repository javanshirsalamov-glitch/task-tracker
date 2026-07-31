import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, getDocs, updateDoc, doc, addDoc, query, where, deleteDoc } from 'firebase/firestore';

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [newNickname, setNewNickname] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');
  const [deleting, setDeleting] = useState(null);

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

  const deleteUser = async (userId, userName) => {
    if (window.confirm(`Ты уверен? Удалить ${userName}?`)) {
      setDeleting(userId);
      try {
        await deleteDoc(doc(db, 'users', userId));
        setUsers(users.filter(u => u.id !== userId));
        setMessage(`✅ ${userName} удалён!`);
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('❌ Ошибка удаления: ' + error.message);
      }
      setDeleting(null);
    }
  };

  const isMobile = window.innerWidth < 768;

  if (loading) return <div>Загрузка...</div>;

  return (
    <div style={{
      background: 'white',
      padding: isMobile ? '15px' : '20px',
      borderRadius: '15px',
      marginTop: isMobile ? '15px' : '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    }}>
      <h2 style={{ marginTop: '0', fontSize: isMobile ? '20px' : '24px' }}>👥 Управление пользователями</h2>
      
      <div style={{
        background: '#f5f5f5',
        padding: isMobile ? '12px' : '15px',
        borderRadius: '10px',
        marginBottom: isMobile ? '15px' : '20px'
      }}>
        <h3 style={{ marginTop: '0', fontSize: isMobile ? '14px' : '16px' }}>➕ Добавить сотрудника</h3>
        
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="Email сотрудника"
          style={{
            width: '100%',
            padding: isMobile ? '10px' : '10px',
            marginBottom: '10px',
            boxSizing: 'border-box',
            border: '1px solid #ddd',
            borderRadius: '6px',
            fontSize: isMobile ? '14px' : '16px'
          }}
        />

        <input
          type="text"
          value={newNickname}
          onChange={(e) => setNewNickname(e.target.value)}
          placeholder="Никнейм"
          style={{
            width: '100%',
            padding: isMobile ? '10px' : '10px',
            marginBottom: '10px',
            boxSizing: 'border-box',
            border: '1px solid #ddd',
            borderRadius: '6px',
            fontSize: isMobile ? '14px' : '16px'
          }}
        />

        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          style={{
            width: '100%',
            padding: isMobile ? '10px' : '10px',
            marginBottom: '10px',
            boxSizing: 'border-box',
            border: '1px solid #ddd',
            borderRadius: '6px',
            fontSize: isMobile ? '14px' : '16px'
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
            padding: isMobile ? '10px' : '10px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: creating ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            fontSize: isMobile ? '14px' : '16px',
            opacity: creating ? 0.7 : 1
          }}
        >
          {creating ? 'Создаю...' : 'Создать'}
        </button>

        {message && <p style={{ marginTop: '10px', fontSize: isMobile ? '12px' : '14px', color: message.includes('✅') ? '#4caf50' : '#d32f2f' }}>
          {message}
        </p>}
      </div>

      <h3 style={{ fontSize: isMobile ? '14px' : '16px', marginTop: isMobile ? '15px' : '20px' }}>Все сотрудники</h3>
      
      {users.length === 0 ? (
        <p>Пока нет пользователей</p>
      ) : (
        <div>
          {users.map(user => (
            <div 
              key={user.id}
              style={{
                padding: isMobile ? '12px' : '15px',
                background: '#f5f5f5',
                marginBottom: isMobile ? '8px' : '10px',
                borderRadius: '8px'
              }}
            >
              <div style={{ marginBottom: '10px' }}>
                <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', fontSize: isMobile ? '13px' : '14px' }}>
                  Никнейм: 
                  <input
                    type="text"
                    value={user.nickname || ''}
                    onChange={(e) => changeNickname(user.id, e.target.value)}
                    onBlur={(e) => changeNickname(user.id, e.target.value)}
                    style={{
                      marginLeft: '8px',
                      padding: isMobile ? '6px' : '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      width: isMobile ? 'calc(100% - 30px)' : '150px',
                      fontSize: isMobile ? '12px' : '14px'
                    }}
                  />
                </p>
                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: isMobile ? '12px' : '14px' }}>
                  Email: {user.email}
                </p>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: isMobile ? '12px' : '14px', color: '#666' }}>Роль:</span>
                  <select
                    value={user.role || 'user'}
                    onChange={(e) => changeRole(user.id, e.target.value)}
                    style={{
                      padding: isMobile ? '6px' : '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: isMobile ? '12px' : '14px'
                    }}
                  >
                    <option value="user">Пользователь</option>
                    <option value="manager">Менеджер</option>
                    <option value="admin">Администратор</option>
                  </select>
                  <button
                    onClick={() => deleteUser(user.id, user.nickname)}
                    disabled={deleting === user.id}
                    style={{
                      padding: isMobile ? '6px 10px' : '8px 12px',
                      background: '#ff6b6b',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: deleting === user.id ? 'not-allowed' : 'pointer',
                      fontSize: isMobile ? '12px' : '14px',
                      fontWeight: 'bold',
                      opacity: deleting === user.id ? 0.7 : 1
                    }}
                    onMouseOver={(e) => !deleting && (e.target.style.background = '#ff5252')}
                    onMouseOut={(e) => e.target.style.background = '#ff6b6b'}
                  >
                    {deleting === user.id ? '...' : '🗑️ Удалить'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;