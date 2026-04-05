require("dotenv").config();
const Fastify = require("fastify");
const cors = require("@fastify/cors");
const { MongoClient, ObjectId } = require("mongodb");

const fastify = Fastify({ logger: true });

let db;

async function connectDB() {
  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  db = client.db();
  fastify.decorate("db", db);
  fastify.decorate("ObjectId", ObjectId);
}

async function start() {
  try {
    await fastify.register(cors, {
      origin: true,
    });

    await connectDB();

    await fastify.register(require("./routes/users"), { prefix: "/api/users" });

    await fastify.listen({ port: process.env.PORT || 5000 });
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();