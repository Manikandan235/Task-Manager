const express = require('express');
const db = require('./db');
const { authenticateToken } = require('./auth');

const router = express.Router();

router.use(authenticateToken);

const isAdmin = (req, res, next) => {
  if (!req.user.isAdmin) return res.status(403).json({ error: 'Requires admin privileges' });
  next();
};

router.use(isAdmin);

// Get all users
router.get('/users', async (req, res) => {
  try {
    const snapshot = await db.collection('users').get();
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      username: doc.data().username,
      is_admin: doc.data().is_admin
    }));
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Get all tasks (with usernames)
router.get('/tasks', async (req, res) => {
  try {
    // Fetch all users to create a mapping for username correlation
    const usersSnapshot = await db.collection('users').get();
    const usersMap = {};
    usersSnapshot.forEach(doc => {
      usersMap[doc.id] = doc.data().username;
    });

    // Fetch all tasks
    const tasksSnapshot = await db.collection('tasks').get();
    let tasks = tasksSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        username: usersMap[data.user_id] || 'Unknown User'
      };
    });

    // Sort by created_at DESC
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

module.exports = router;
