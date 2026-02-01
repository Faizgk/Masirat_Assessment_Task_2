
const { MongoClient } = require("mongodb");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017";
const DB_NAME = "masiratDB";
const COLLECTION_NAME = "users";


//Remove users with invalid email addresses
async function removeInvalidEmails(users) {
    console.log("Removing users with invalid email...");
    const result = await users.deleteMany({
        email: { $not: /@/ },
    });
    console.log(`Deleted ${result.deletedCount} invalid records`);
}


// Convert age field from string to integer
async function convertAgeToInteger(users) {
    console.log("Converting age from string to integer...");
    const result = await users.updateMany(
        { age: { $type: "string" } },
        [
            {
                $set: {
                    age: {
                        $convert: {
                            input: "$age",
                            to: "int",
                            onError: null,
                            onNull: null,
                        },
                    },
                },
            },
        ]
    );
    console.log(`Updated age for ${result.modifiedCount} users`);
}

//Add membershipType field with default value as basic
async function addMembershipType(users) {
    console.log("Adding membershipType field...");
    const result = await users.updateMany(
        { membershipType: { $exists: false } },
        { $set: { membershipType: "basic" } }
    );
    console.log(`Added membershipType to ${result.modifiedCount} users`);
}



//Main migration runner
async function migrate() {
    const client = new MongoClient(MONGO_URI);

    try {
        console.log("Connecting to MongoDB...");
        await client.connect();

        const db = client.db(DB_NAME);
        const users = db.collection(COLLECTION_NAME);

        await removeInvalidEmails(users);
        await convertAgeToInteger(users);
        await addMembershipType(users);

        console.log("Migration completed successfully");
    } catch (err) {
        console.error("Migration failed:", err);
        process.exitCode = 1;
    } finally {
        await client.close();
        console.log("MongoDB connection closed");
    }
}

migrate();
