const AuditLog = require('./auditLog.model');

// The change itself has already happened, so a logging problem must not make
// the request look failed.
const recordChange = async (admin, action, module, docs) => {
  try {
    await AuditLog.insertMany(
      docs.map((doc) => ({
        adminId: admin.id,
        adminEmail: admin.email,
        action,
        module,
        recordId: doc.slug,
        recordTitle: doc.title
      }))
    );
  } catch (err) {
    console.error('[Audit] Could not record a change:', err.message);
  }
};

module.exports = { recordChange };
