const express = require("express");
const authenticated = require("../middleware/userAuth")

const {
  createCashfreeOrder,
  verifyCashfreePayment,
} = require("../controllers/paymentController");

const router = express.Router();
router.post("/create-order",authenticated, createCashfreeOrder);
router.post("/verify-payment",authenticated, verifyCashfreePayment);

module.exports = router;
