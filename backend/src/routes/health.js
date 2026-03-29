const router = require('express').Router();

// Used by the frontend to verify the backend is running.
router.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;

