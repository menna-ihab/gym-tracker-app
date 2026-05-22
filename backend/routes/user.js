const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET user profile
router.get('/', async (req, res) => {
    try {
        let user = await User.findOne();
        if (!user) {
            user = new User({
                name: 'Your Name',
                email: 'user@example.com',
                weightGoal: 75,
                workoutsPerWeekGoal: 4,
                preferredDuration: 60
            });
            await user.save();
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT update user profile
router.put('/', async (req, res) => {
    try {
        let user = await User.findOne();
        if (!user) {
            user = new User();
        }
        
        Object.assign(user, req.body);
        const updatedUser = await user.save();
        res.json(updatedUser);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;