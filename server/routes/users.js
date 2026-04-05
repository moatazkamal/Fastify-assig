module.exports = async function (fastify, options) {
  const usersCollection = fastify.db.collection("users");
  const ObjectId = fastify.ObjectId;

  // GET all users
  fastify.get("/", async (request, reply) => {
    const users = await usersCollection.find().toArray();
    reply.send(users);
  });

  // GET user by id
  fastify.get("/:id", async (request, reply) => {
    try {
      const user = await usersCollection.findOne({
        _id: new ObjectId(request.params.id),
      });

      if (!user) {
        return reply.code(404).send({ message: "User not found" });
      }

      reply.send(user);
    } catch (error) {
      reply.code(400).send({ message: "Invalid ID" });
    }
  });

  // CREATE user
  fastify.post("/", async (request, reply) => {
    const { first_name, last_name, email, age } = request.body;

    if (!first_name || !last_name || !email || !age) {
      return reply.code(400).send({ message: "All fields are required" });
    }

    const result = await usersCollection.insertOne({
      first_name,
      last_name,
      email,
      age: Number(age),
    });

    reply.code(201).send({
      message: "User created successfully",
      insertedId: result.insertedId,
    });
  });

  // UPDATE user
  fastify.put("/:id", async (request, reply) => {
    try {
      const { first_name, last_name, email, age } = request.body;

      const result = await usersCollection.updateOne(
        { _id: new ObjectId(request.params.id) },
        {
          $set: {
            first_name,
            last_name,
            email,
            age: Number(age),
          },
        }
      );

      if (result.matchedCount === 0) {
        return reply.code(404).send({ message: "User not found" });
      }

      reply.send({ message: "User updated successfully" });
    } catch (error) {
      reply.code(400).send({ message: "Invalid ID" });
    }
  });

  // DELETE user
  fastify.delete("/:id", async (request, reply) => {
    try {
      const result = await usersCollection.deleteOne({
        _id: new ObjectId(request.params.id),
      });

      if (result.deletedCount === 0) {
        return reply.code(404).send({ message: "User not found" });
      }

      reply.send({ message: "User deleted successfully" });
    } catch (error) {
      reply.code(400).send({ message: "Invalid ID" });
    }
  });
};