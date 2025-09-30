import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Check if user already exists
  const existingUser = await db.select().from(users).where(eq(users.username, "alexchen"));
  
  if (existingUser.length === 0) {
    // Create sample user
    await db.insert(users).values({
      id: "user-1",
      username: "alexchen",
      password: "hashedpassword", // In production, this should be properly hashed
      firstName: "Alex",
      lastName: "Chen",
      email: "alex.chen@example.com",
      title: "Senior Product Manager",
      company: "Tech Innovations Inc.",
      bio: "Passionate about building products that make a difference",
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
      role: "user",
    });
    console.log("✓ Sample user created");
  } else {
    console.log("✓ Sample user already exists");
  }

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
