// const User = require('../models/User');
// const { generateToken } = require('../utils/jwt');
// const { registerSchema, loginSchema } = require('../utils/validation');

// // @desc    Register user
// // @route   POST /api/auth/register
// // @access  Public
// exports.register = async (req, res) => {
//     try {
//         const { error } = registerSchema.validate(req.body);
//         if (error) {
//             return res.status(400).json({
//                 success: false,
//                 message: error.details[0].message
//             });
//         }

//         const { name, email, password } = req.body;

//         const existingUser = await User.findByEmail(email);
//         if (existingUser) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'User already exists with this email'
//             });
//         }

//         const user = await User.create({ name, email, password });
//         const token = generateToken(user.id);

//         res.status(201).json({
//             success: true,
//             message: 'User registered successfully',
//             data: {
//                 user,
//                 token
//             }
//         });
//     } catch (error) {
//         console.error('Register error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Registration failed',
//             error: error.message
//         });
//     }
// };

// // @desc    Login user
// // @route   POST /api/auth/login
// // @access  Public
// exports.login = async (req, res) => {
//     try {
//         const { error } = loginSchema.validate(req.body);
//         if (error) {
//             return res.status(400).json({
//                 success: false,
//                 message: error.details[0].message
//             });
//         }

//         const { email, password } = req.body;

//         const user = await User.findByEmail(email);
//         if (!user) {
//             return res.status(401).json({
//                 success: false,
//                 message: 'Invalid email or password'
//             });
//         }

//         if (!user.is_active) {
//             return res.status(403).json({
//                 success: false,
//                 message: 'Account is deactivated. Please contact support.'
//             });
//         }

//         const isPasswordValid = await User.comparePassword(password, user.password);
//         if (!isPasswordValid) {
//             return res.status(401).json({
//                 success: false,
//                 message: 'Invalid email or password'
//             });
//         }

//         await User.updateLastLogin(user.id);

//         const token = generateToken(user.id);

//         // Remove password from response
//         delete user.password;

//         res.status(200).json({
//             success: true,
//             message: 'Login successful',
//             data: {
//                 user,  // Full user data including all fields
//                 token
//             }
//         });
//     } catch (error) {
//         console.error('Login error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Login failed',
//             error: error.message
//         });
//     }
// };

// // @desc    Get current user
// // @route   GET /api/auth/me
// // @access  Private
// exports.getMe = async (req, res) => {
//     try {
//         const user = await User.findById(req.user.id);
//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'User not found'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             data: { user }
//         });
//     } catch (error) {
//         console.error('Get me error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get user data'
//         });
//     }
// };

// // @desc    Logout user
// // @route   POST /api/auth/logout
// // @access  Private
// exports.logout = async (req, res) => {
//     res.status(200).json({
//         success: true,
//         message: 'Logged out successfully'
//     });
// };


// // In the register function, add referralCode to the create call
// const user = await User.create({ 
//     name, 
//     email, 
//     password,
//     referralCode: req.body.referralCode || null 
// });

const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { registerSchema, loginSchema } = require('../utils/validation');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { error } = registerSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        // Get referral code from request body (if provided)
        const { name, email, password, referralCode } = req.body;

        // Check if user exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Create user with referral code (auto-generates if none provided)
        const user = await User.create({ 
            name, 
            email, 
            password,
            referralCode: referralCode || null  // Pass referral code if someone referred them
        });

        // Generate JWT token
        const token = generateToken(user.id);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user,
                token,
                referralCode: user.referral_code,  // Return the generated code
                referralLink: `https://xevora.app/register?ref=${user.referral_code}`
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

// ... rest of the controller (login, getMe, logout)
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { error } = loginSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const { email, password } = req.body;

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact support.'
            });
        }

        const isPasswordValid = await User.comparePassword(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        await User.updateLastLogin(user.id);

        const token = generateToken(user.id);

        // Remove password from response
        delete user.password;

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user,
                token
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { user }
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user data'
        });
    }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });
};