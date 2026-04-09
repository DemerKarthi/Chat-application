const { createClient } = require('redis');
const { createAdapter } = require('@socket.io/redis-adapter');

module.exports = async (io) => {
    const pubClient = createClient({ url: "redis://localhost:6379" });
    const subClient = pubClient.duplicate();

    await pubClient.connect();
    await subClient.connect();

    io.adapter(createAdapter(pubClient, subClient));
}