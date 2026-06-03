const Log = require("../models/Log");

const createLog = async ({
  action,
  user,
  role,
  target,
  blockHash,
  type = "system",
}) => {
  try {
    await Log.create({
      action,
      user,
      role,
      target,
      hash: blockHash || "",
      type,
    });
  } catch (error) {
    console.log(
      "Log creation failed:",
      error.message
    );
  }
};

module.exports = createLog;