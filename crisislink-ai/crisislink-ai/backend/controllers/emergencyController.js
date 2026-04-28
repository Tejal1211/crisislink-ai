const { getFirestore } = require('../config/firebase');
const { v4: uuidv4 } = require('uuid');

const createEmergency = async (req, res) => {
  try {
    const { uid } = req.user;
    const { type, description, severity, location, voiceNote } = req.body;

    if (!type || !description) {
      return res.status(400).json({ error: 'Type and description are required' });
    }

    const db = getFirestore();
    const userDoc = await db.collection('users').doc(uid).get();
    const userData = userDoc.data() || {};

    const emergencyId = uuidv4();
    const emergency = {
      id: emergencyId,
      userId: uid,
      userName: userData.name || 'Unknown',
      userEmail: userData.email || '',
      type,
      description,
      severity: severity || 'medium',
      location: location || { lat: 0, lng: 0, address: 'Unknown' },
      status: 'active',
      responderAssigned: null,
      timestamp: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photoUrl: req.file ? req.file.path : null,
      voiceNote: voiceNote || null,
    };

    await db.collection('emergencies').doc(emergencyId).set(emergency);

    res.status(201).json({ message: 'Emergency alert created', emergency });
  } catch (error) {
    console.error('Create emergency error:', error);
    res.status(500).json({ error: error.message || 'Failed to create emergency' });
  }
};

const getAllEmergencies = async (req, res) => {
  try {
    const db = getFirestore();
    const { status, type, severity, limit = 50 } = req.query;

    let query = db.collection('emergencies').orderBy('timestamp', 'desc');

    if (status) query = query.where('status', '==', status);
    if (type) query = query.where('type', '==', type);
    if (severity) query = query.where('severity', '==', severity);

    const snapshot = await query.limit(Number(limit)).get();
    const emergencies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.json({ emergencies, total: emergencies.length });
  } catch (error) {
    console.error('Get all emergencies error:', error);
    res.status(500).json({ error: error.message });
  }
};

const getMyEmergencies = async (req, res) => {
  try {
    const { uid } = req.user;
    const db = getFirestore();

    const snapshot = await db.collection('emergencies')
      .where('userId', '==', uid)
      .orderBy('timestamp', 'desc')
      .get();

    const emergencies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ emergencies });
  } catch (error) {
    console.error('Get my emergencies error:', error);
    res.status(500).json({ error: error.message });
  }
};

const assignResponder = async (req, res) => {
  try {
    const { id } = req.params;
    const { responderId, responderName } = req.body;

    if (!responderId) {
      return res.status(400).json({ error: 'Responder ID is required' });
    }

    const db = getFirestore();
    const emergencyRef = db.collection('emergencies').doc(id);
    const doc = await emergencyRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    await emergencyRef.update({
      responderAssigned: { id: responderId, name: responderName || 'Responder' },
      status: 'responding',
      updatedAt: new Date().toISOString(),
    });

    // Update responder availability
    if (responderId) {
      await db.collection('responders').doc(responderId).update({
        availability: false,
        currentEmergency: id,
      }).catch(() => {}); // Ignore if responder doc doesn't exist
    }

    res.json({ message: 'Responder assigned successfully' });
  } catch (error) {
    console.error('Assign responder error:', error);
    res.status(500).json({ error: error.message });
  }
};

const resolveEmergency = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolution } = req.body;
    const db = getFirestore();

    const emergencyRef = db.collection('emergencies').doc(id);
    const doc = await emergencyRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    const emergencyData = doc.data();
    await emergencyRef.update({
      status: 'resolved',
      resolution: resolution || 'Resolved by admin',
      resolvedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Free up responder
    if (emergencyData.responderAssigned?.id) {
      await db.collection('responders').doc(emergencyData.responderAssigned.id).update({
        availability: true,
        currentEmergency: null,
      }).catch(() => {});
    }

    res.json({ message: 'Emergency resolved successfully' });
  } catch (error) {
    console.error('Resolve emergency error:', error);
    res.status(500).json({ error: error.message });
  }
};

const getEmergencyById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getFirestore();
    const doc = await db.collection('emergencies').doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    res.json({ emergency: { id: doc.id, ...doc.data() } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createEmergency,
  getAllEmergencies,
  getMyEmergencies,
  assignResponder,
  resolveEmergency,
  getEmergencyById,
};
