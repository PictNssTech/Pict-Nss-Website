const express = require('express');
const controller = require('./activity.controller');
const requireStrings = require('../../middlewares/requireStrings.middleware');

const adminRoutes = express.Router();
adminRoutes.get('/', controller.adminList);
adminRoutes.post('/', controller.create);
// Must stay above /:id, or "by-title-date" would be read as an id
adminRoutes.delete('/by-title-date', requireStrings('title', 'date'), controller.removeByTitleDate);
adminRoutes.get('/:id', controller.adminGet);
adminRoutes.patch('/:id', controller.update);
adminRoutes.delete('/:id', controller.removeById);

const publicRoutes = express.Router();
publicRoutes.get('/', controller.publicList);
publicRoutes.get('/years', controller.publicYears);
publicRoutes.get('/:id', controller.publicGet);

module.exports = { adminRoutes, publicRoutes };
