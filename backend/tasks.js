const express = require('express');
const db = require('./db');
const { authenticateToken } = require('./auth');

const router = express.Router();

router.use(authenticateToken);

// Get all tasks for user
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('tasks')
      .where('user_id', '==', req.user.userId)
      .get();
      
    let tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Sort in memory to avoid needing composite indexes right out of the gate
    tasks.sort((a, b) => {
      const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return timeB - timeA;
    });

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Create task
router.post('/', async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  try {
    const newTask = {
      user_id: req.user.userId,
      title,
      description: description || '',
      status: 'pending',
      created_at: new Date().toISOString()
    };
    const docRef = await db.collection('tasks').add(newTask);
    res.status(201).json({ id: docRef.id, ...newTask });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  const { title, description, status } = req.body;
  
  try {
    const taskRef = db.collection('tasks').doc(req.params.id);
    const doc = await taskRef.get();
    
    if (!doc.exists) return res.status(404).json({ error: 'Task not found' });
    if (doc.data().user_id !== req.user.userId) return res.status(403).json({ error: 'Access denied' });
    
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    await taskRef.update(updateData);
    
    const updatedDoc = await taskRef.get();
    res.json({ id: updatedDoc.id, ...updatedDoc.data() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const taskRef = db.collection('tasks').doc(req.params.id);
    const doc = await taskRef.get();
    
    if (!doc.exists) return res.status(404).json({ error: 'Task not found' });
    if (doc.data().user_id !== req.user.userId) return res.status(403).json({ error: 'Access denied' });

    await taskRef.delete();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
