require("dotenv").config({ path: "./config.env" });
const mongoose = require("mongoose");
const fs = require("fs");
const User = require("./../models/userSchema");
const Transaction = require("./../models/transactionSchema");
const DB = process.env.MONGO_URL.replace(
  "<db_password>",
  process.env.DB_PASSWORD,
);

mongoose.connect(DB).then(() => {
  console.log("DB connection succesfull");
});
const usersData = JSON.parse(
  fs.readFileSync(`${__dirname}/users.json`, "utf-8"),
);
const transactionData = JSON.parse(
  fs.readFileSync(`${__dirname}/transaction.json`, "utf-8"),
);

const importData = async () => {
  try {
    const createdUsers = await User.create(usersData, {
      validateBeforeSave: false,
    });

    // take first user
    const userId = createdUsers[0]._id;

    // attach dynamically
    const transactionsWithUser = transactionData.map((t) => ({
      ...t,
      userId,
    }));

    await Transaction.create(transactionsWithUser);

    console.log("data imported succesfully");
    process.exit();
  } catch (err) {
    console.log("Data improted failed");
    console.log(err.message);
    process.exit();
  }
};

const deleteData = async () => {
  try {
    await User.deleteMany();
    await Transaction.deleteMany();

    console.log("Data deleted succesfully");

    process.exit();
  } catch (err) {
    console.log("Data deletion failed");
    process.exit();
  }
};

if (process.argv[2] == "--import") {
  importData();
} else if (process.argv[2] == "--delete") {
  deleteData();
}
