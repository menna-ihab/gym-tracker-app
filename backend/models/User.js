const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    weightGoal: {
        type: Number,
        min: 50,
        max: 500
    },
    workoutsPerWeekGoal: {
        type: Number,
        min: 1,
        max: 7,
        default: 3
    },
    preferredDuration: {
        type: Number,
        min: 15,
        max: 180,
        default: 60
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);