const jwt = require('jsonwebtoken');

const JWT_SECRET = 'secretkey';
module.exports = (socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) return next(new Error('No token found'));

    try {
        const decode = jwt.verify(token, JWT_SECRET);
        socket.userId = decode.id;
        next();
    } catch (error) {
        console.log(error);
        next(new Error('Invalid token'));
    }

}