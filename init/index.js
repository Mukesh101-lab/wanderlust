const mongoose = require('mongoose');
const Listing = require("../models/listing.js");
const data = require("./data.js");

const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

main().then((res) =>{
    console.log("connection successful")
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
  await initDB();
}


async function initDB() {
  try {

    await Listing.deleteMany({});
    await Listing.insertMany(data.data); 

    console.log('Listing saved successfully');
  } catch (err) {
    console.log(err);
  }
}
