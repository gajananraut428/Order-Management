const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ordersController');

router.get('/', ctrl.getAllOrders);
router.get('/:id', ctrl.getOrder);
router.post('/', ctrl.createOrder);
router.put('/:id', ctrl.updateOrder);
router.delete('/:id', ctrl.deleteOrder);

module.exports = router;
