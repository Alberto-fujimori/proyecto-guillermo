module.exports.port = Number(process.env.SAILS_PORT || 1337);
module.exports.explicitHost = process.env.BIND_ADDRESS || '127.0.0.1';
