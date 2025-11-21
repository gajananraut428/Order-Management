const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderItemsController');

router.put('/:id', ctrl.updateItem);
router.delete('/:id', ctrl.deleteItem);

module.exports = router;
