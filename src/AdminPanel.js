import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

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
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <p style={{ margin: '0', fontWeight: 'bold' }}>{user.email}</p>
                <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
                  Роль: <strong>{user.role || 'user'}</strong>
                </p>
              </div>
              <select
                value={user.role || 'user'}
                onChange={(e) => changeRole(user.id, e.target.value)}
                style={{
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #ddd',
                  cursor: 'pointer'
                }}
              >
                <option value="user">Пользователь</option>
                <option value="manager">Менеджер</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;