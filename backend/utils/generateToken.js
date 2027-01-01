const jwt = require('jsonwebtoken')

function generateToken(user) {
    return jwt.sign(
        {
            user_id: user.user_id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {expiresIn: id}
    )
}

module.exports = generateToken
