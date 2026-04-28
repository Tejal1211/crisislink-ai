const { getFirestore } = require('../config/firebase');

const getAnalytics = async (req, res) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('emergencies').orderBy('timestamp', 'desc').limit(500).get();
    const emergencies = snapshot.docs.map(doc => doc.data());

    // Incident type breakdown
    const typeCount = {};
    const severityCount = { low: 0, medium: 0, high: 0, critical: 0 };
    const statusCount = { active: 0, responding: 0, resolved: 0 };
    const monthlyData = {};
    let totalResponseTime = 0;
    let responseTimeCount = 0;
    const locationData = [];

    emergencies.forEach(e => {
      // Type
      typeCount[e.type] = (typeCount[e.type] || 0) + 1;

      // Severity
      if (e.severity && severityCount.hasOwnProperty(e.severity)) {
        severityCount[e.severity]++;
      }

      // Status
      if (e.status && statusCount.hasOwnProperty(e.status)) {
        statusCount[e.status]++;
      }

      // Monthly
      if (e.timestamp) {
        const month = new Date(e.timestamp).toLocaleString('default', { month: 'short', year: '2-digit' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      }

      // Response time
      if (e.timestamp && e.updatedAt && e.status === 'resolved') {
        const diff = new Date(e.updatedAt) - new Date(e.timestamp);
        totalResponseTime += diff / 60000; // minutes
        responseTimeCount++;
      }

      // Location data
      if (e.location?.lat && e.location?.lng) {
        locationData.push({
          lat: e.location.lat,
          lng: e.location.lng,
          type: e.type,
          severity: e.severity,
        });
      }
    });

    const avgResponseTime = responseTimeCount > 0
      ? Math.round(totalResponseTime / responseTimeCount)
      : 0;

    // Sort monthly data
    const last6Months = Object.entries(monthlyData)
      .slice(-6)
      .map(([month, count]) => ({ month, count }));

    res.json({
      analytics: {
        total: emergencies.length,
        typeBreakdown: Object.entries(typeCount).map(([name, value]) => ({ name, value })),
        severityBreakdown: Object.entries(severityCount).map(([name, value]) => ({ name, value })),
        statusBreakdown: Object.entries(statusCount).map(([name, value]) => ({ name, value })),
        monthlyTrend: last6Months,
        avgResponseTime,
        locationHotspots: locationData.slice(0, 50),
        activeAlerts: statusCount.active + statusCount.responding,
        resolvedToday: emergencies.filter(e => {
          if (!e.resolvedAt) return false;
          const today = new Date().toDateString();
          return new Date(e.resolvedAt).toDateString() === today;
        }).length,
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: error.message });
  }
};

const getResponders = async (req, res) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('responders').get();
    const responders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ responders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateResponderLocation = async (req, res) => {
  try {
    const { uid } = req.user;
    const { lat, lng } = req.body;
    const db = getFirestore();

    await db.collection('responders').doc(uid).set({
      id: uid,
      liveLocation: { lat, lng, updatedAt: new Date().toISOString() },
    }, { merge: true });

    res.json({ message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getAnalytics, getResponders, updateResponderLocation };
