const User = require('../models/User');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const { signToken } = require('../utils/jwt');

exports.register = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(400).json({ success: false, message: 'Email already in use' });
        }

        const usernameExists = await User.findOne({ username });
        if (usernameExists) {
            return res.status(400).json({ success: false, message: 'Username already taken' });
        }

        const user = await User.create({ username, email, password });
        const token = signToken(user._id);

        res.status(201).json({
            success: true,
            token,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = signToken(user._id);

        res.status(200).json({
            success: true,
            token,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

exports.getMe = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: req.user
        });
    } catch (error) {
        next(error);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const [questionsCount, answersCount, acceptedCount, questions] = await Promise.all([
            Question.countDocuments({ author: userId }),
            Answer.countDocuments({ author: userId }),
            Answer.countDocuments({ author: userId, isAccepted: true }),
            Question.find({ author: userId })
                .sort({ createdAt: -1 })
                .limit(20)
                .populate('author', 'username avatar')
        ]);

        res.status(200).json({
            success: true,
            data: {
                user: req.user,
                stats: {
                    questionsCount,
                    answersCount,
                    acceptedCount,
                    reputation: req.user.reputation || 0
                },
                questions
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.updateMe = async (req, res, next) => {
    try {
        const updates = {};
        if (typeof req.body.username === 'string') {
            const trimmed = req.body.username.trim();
            if (trimmed.length < 3 || trimmed.length > 30) {
                return res.status(400).json({ success: false, message: 'Username must be between 3 and 30 characters' });
            }
            const existing = await User.findOne({ username: trimmed, _id: { $ne: req.user._id } });
            if (existing) {
                return res.status(400).json({ success: false, message: 'Username already taken' });
            }
            updates.username = trimmed;
        }
        if (typeof req.body.bio === 'string') {
            if (req.body.bio.length > 200) {
                return res.status(400).json({ success: false, message: 'Bio cannot exceed 200 characters' });
            }
            updates.bio = req.body.bio.trim();
        }
        if (typeof req.body.avatar === 'string') {
            const avatar = req.body.avatar.trim();
            if (avatar && !/^https?:\/\//i.test(avatar)) {
                return res.status(400).json({ success: false, message: 'Avatar must be a valid http(s) URL' });
            }
            updates.avatar = avatar;
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            { returnDocument: 'after', runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: updatedUser
        });
    } catch (error) {
        next(error);
    }
};
