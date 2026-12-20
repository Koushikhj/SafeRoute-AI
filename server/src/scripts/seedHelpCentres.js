
import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import fs from "node:fs/promises";
import connectDB from "../config/db.js";
import HelpCentre from "../models/HelpCentre.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const DATA_FILE = new URL(
  "../../data/help-centres-validated.json",
  import.meta.url
);

const BATCH_SIZE = 1000;

const seedHelpCentres = async () => {
  try {
    const rawData = await fs.readFile(DATA_FILE, "utf8");
    const helpCentres = JSON.parse(rawData);

    console.log("Records loaded:", helpCentres.length);

    await connectDB();

    let inserted = 0;
    let skipped = 0;

    for (let i = 0; i < helpCentres.length; i += BATCH_SIZE) {
      const batch = helpCentres.slice(i, i + BATCH_SIZE);

      const operations = batch.map((centre) => ({
        updateOne: {
          filter: {
            name: centre.name,
            type: centre.type,
            "location.coordinates": centre.location.coordinates,
          },
          update: {
            $setOnInsert: {
              name: centre.name,
              type: centre.type,
              address: centre.address,
              phone: centre.phone || null,
              location: centre.location,
              isAvailable: true,
            },
          },
          upsert: true,
        },
      }));

      const result = await HelpCentre.bulkWrite(
        operations,
        { ordered: false }
      );

      inserted += result.upsertedCount;
      skipped += result.matchedCount;

      const processed = Math.min(
        i + BATCH_SIZE,
        helpCentres.length
      );

      const percentage = (
        (processed / helpCentres.length) * 100
      ).toFixed(2);

      console.log(
        `Processed: ${processed}/${helpCentres.length} (${percentage}%)`
      );
    }

    console.log("\nImport completed successfully!");
    console.log("Inserted:", inserted);
    console.log("Existing records skipped:", skipped);
    console.log(
      "Total in MongoDB:",
      await HelpCentre.countDocuments()
    );

    const statistics = await HelpCentre.aggregate([
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
        },
      },
    ]);

    console.table(statistics);

  } catch (error) {
    console.error("Import failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedHelpCentres();
