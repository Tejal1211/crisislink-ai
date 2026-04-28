const { getFirestore, getAuth } = require('../config/firebase');

const register = async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const auth = getAuth();
    const db = getFirestore();

    // Create Firebase Auth user
    const userRecord = await auth.createUser({ email, password, displayName: name });

    // Store user profile in Firestore
    await db.collection('users').doc(userRecord.uid).set({
      id: userRecord.uid,
      name,
      email,
      role: ['admin', 'responder', 'user'].includes(role) ? role : 'user',
      createdAt: new Date().toISOString(),
      isActive: true,
    });

    res.status(201).json({
      message: 'User registered successfully',
      uid: userRecord.uid,
      email,
      name,
      role,
    });
  } catch (error) {
    console.error('Register error:', error);
    if (error.code === 'auth/email-already-exists') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { uid } = req.user; // from verifyToken middleware
    const db = getFirestore();
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      // Auto-create profile if social login
      const auth = getAuth();
      const userRecord = await auth.getUser(uid);
      const newUser = {
        id: uid,
        name: userRecord.displayName || 'User',
        email: userRecord.email,
        role: 'user',
        createdAt: new Date().toISOString(),
        isActive: true,
      };
      await db.collection('users').doc(uid).set(newUser);
      return res.json({ user: newUser });
    }

    res.json({ user: { id: uid, ...userDoc.data() } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message || 'Login failed' });
  }
};

const getProfile = async (req, res) => {
  try {
    const { uid } = req.user;
    const db = getFirestore();
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: { id: uid, ...userDoc.data() } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { register, login, getProfile };
