// Backend/routes/coordinator.js
const express = require("express");
const router = express.Router();

const { coordinatorLogin } = require("../controllers/coordinatorAuthController");
const { createCoordinator, getAllCoordinators } = require("../controllers/coordinatorController");

router.post("/login", coordinatorLogin);
router.post("/create", createCoordinator);
router.get("/all", getAllCoordinators);

module.exports = router;
