require("dotenv").config();
const { sequelize } = require("./models");

async function setupNeonDatabase() {
  try {
    console.log("🔗 Testing Neon database connection...");
    await sequelize.authenticate();
    console.log("✅ Connected to Neon database successfully!");

    console.log("🔧 Syncing database models...");
    await sequelize.sync({ force: false }); // Use { force: true } only if you want to recreate tables
    console.log("✅ Database models synced!");

    console.log("🎉 Neon database setup completed!");
  } catch (error) {
    console.error("❌ Error setting up Neon database:", error);
  } finally {
    await sequelize.close();
  }
}

setupNeonDatabase();
