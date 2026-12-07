const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB Connected Successfully'))
.catch(err => console.log('MongoDB Error:', err));

// User Model
const User = mongoose.model('User', {
name: String,
email: { type: String, unique: true },
password: String,
phone: String
});

// REGISTER API
app.post('/register', async (req, res) => {
try {
const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return res.status(400).json({
            message: 'Email already registered'
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
        name,
        email,
        password: hashedPassword,
        phone
    });

    await user.save();

    res.status(201).json({
        message: 'Student Registered Successfully!'
    });

} catch (error) {
    console.log(error);
    res.status(500).json({
        message: 'Registration Failed'
    });
}

});

// LOGIN API
app.post('/login', async (req, res) => {
try {
const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Email and password are required'
        });
    }

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(401).json({
            message: 'User not found'
        });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(401).json({
            message: 'Invalid password'
        });
    }

    res.status(200).json({
        message: 'Login Successful!',
        name: user.name
    });

} catch (error) {
    console.log(error);
    res.status(500).json({
        message: 'Login Failed'
    });
}

});

// START SERVER
app.listen(3000, () => {
console.log('Server running on port 3000');
});