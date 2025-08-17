const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
dotenv.config();
const User = require('../modules/userSchema'); // ✅ ঠিক করে নেওয়া
const generateToken = require('../utils/generateToken');
const passport = require('passport');
const jwt = require('jsonwebtoken'); // Add this line at the top with other requires


router.post('/register', async (req, res) => {
    try {
        const { name, email, password , } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const existuser = await User.findOne({ email });


        if (existuser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }
         

        const newSalt = await bcrypt.genSalt(Number(process.env.SALT))
        // console.log(process.env.SALT);
        const hashpassword = await bcrypt.hash(password, newSalt)


        const newUser = new User({ name, email, password: hashpassword, });
        await newUser.save();

        const auth_Token = await generateToken(newUser)

        res.status(201).json({ message: 'User registered successfully',auth_Token });
    } catch (error) {
        console.error(error); // ✅ Debugging এর জন্য
        res.status(500).json({ message: 'Internal server error' });
    }
});


router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'All fields are required' 
            });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() })
                              .select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate token (simplified structure)
       const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_TOKEN_SECRET_KEY, // Correct env variable
    { expiresIn: '1h' }
);


        res.status(200).json({
            success: true,
            message: 'Login successful',
            token: token, // Direct token string
            user: {
                _id: user._id,
                email: user.email,
                name: user.name
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});


router.get('/profile', passport.authenticate('jwt',{session: false}), async (req, res) => {

    try {
        const {email}= req.body;

        if (!email) {
            return res.status(400).json({message:'All fields are required'})
        }

        const existuser = await User.findOne({ email})
        console.log(existuser);
        
        if (!existuser) {
            return res.status(400).json ({message:' User Dose not exists with this email'})
        }
        const { auth_Token } = await generateToken(existuser);
        const user = req.user; 
        res.status(200).json ({  
            name : existuser.name, 
           email : existuser.email,
        createdAt: existuser.createdAt, 
        auth_Token: auth_Token
        })

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" })
    }
})
module.exports = router;
