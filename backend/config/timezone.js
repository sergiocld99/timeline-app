// Clients send wall-clock dates without a zone, and Mongoose parses those in the process timezone.
// UTC keeps the digits as they are on any machine, as it already happens in Docker.
process.env.TZ = 'UTC';
