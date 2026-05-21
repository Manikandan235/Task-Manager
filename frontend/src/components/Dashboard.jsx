import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Check, Trash2, Edit2, Clock } from 'lucide-react';
import TaskForm from './TaskForm';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('/api/tasks');
      setTasks(res.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await axios.delete(`/api/tasks/${id}`);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await axios.put(`/api/tasks/${task.id}`, { status: newStatus });
      setTasks(tasks.map(t => (t.id === task.id ? res.data : t)));
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const openEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const openNewModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="task-header">
        <div>
          <h2>Your Tasks</h2>
          <p className="text-muted">Manage your daily tasks and productivity</p>
        </div>
        <button className="btn btn-primary" onClick={openNewModal}>
          <Plus size={18} style={{ marginRight: '8px' }} />
          New Task
        </button>
      </div>

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>No tasks yet</h3>
          <p className="text-muted mb-4">Get started by creating your first task.</p>
          <button className="btn btn-primary" onClick={openNewModal}>Create Task</button>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map(task => (
            <div key={task.id} className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 className="task-title">{task.title}</h3>
                <span className={`status-badge ${task.status === 'completed' ? 'status-completed' : 'status-pending'}`}>
                  {task.status}
                </span>
              </div>
              <p className="task-desc">{task.description}</p>
              
              <div className="task-footer">
                <span className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={14} />
                  {new Date(task.created_at).toLocaleDateString()}
                </span>
                <div className="task-actions">
                  <button className="btn-icon" onClick={() => toggleStatus(task)} title={task.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}>
                    <Check size={18} color={task.status === 'completed' ? '#10b981' : undefined} />
                  </button>
                  <button className="btn-icon" onClick={() => openEditModal(task)} title="Edit">
                    <Edit2 size={18} />
                  </button>
                  <button className="btn-icon" onClick={() => handleDelete(task.id)} title="Delete">
                    <Trash2 size={18} color="#ef4444" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <TaskForm 
          task={taskToEdit} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false);
            fetchTasks();
          }} 
        />
      )}
    </div>
  );
};

export default Dashboard;
