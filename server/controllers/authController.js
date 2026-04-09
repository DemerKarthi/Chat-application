const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'secretkey';

exports.register = async (req, res) => {
    try {
        console.log("reuest", req);

        const { username, password } = req.body;
        const getUser = await User.findOne({
            where: {
                username
            }
        });

        if (getUser) return res.status(400).json({ message: "Username already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ username, password: hashedPassword });
        res.status(201).json({ message: "User created successfully", user });
    } catch (err) {
        console.log("Error at resiter", err);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({
            where: {
                username
            }
        });

        if (!user) return res.status(404).json({ message: "User not found" });

        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) return res.status(401).json({ message: "Invalid password" });

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "13d" });

        res.status(200).json({ message: "Login successful", token, user });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
}