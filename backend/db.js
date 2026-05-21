require('dotenv').config();
const admin = require('firebase-admin');
const bcrypt = require('bcryptjs');

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  try {
    // Uses GOOGLE_APPLICATION_CREDENTIALS environment variable
    // export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
    console.log('Connected to Firebase Firestore Database');
  } catch (error) {
    console.error('Firebase initialization error. Ensure GOOGLE_APPLICATION_CREDENTIALS is set.', error);
  }
}

const db = admin.firestore();

const initDb = async () => {
  try {
    // Seed admin user
    const usersRef = db.collection('users');
    const adminSnapshot = await usersRef.where('username', '==', 'admin').get();
    
    if (adminSnapshot.empty) {
      const adminPassword = bcrypt.hashSync('admin123', 10);
      await usersRef.add({
        username: 'admin',
        password: adminPassword,
        is_admin: true
      });
      console.log('Database initialized and admin seeded');
    } else {
      console.log('Database admin already exists');
    }
  } catch (err) {
    console.error('Error initializing database', err);
  }
};

initDb();

module.exports = db;
