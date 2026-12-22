const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const guest = await prisma.user.upsert({
    where: { email: "guest@expense-tracker.com" },
    update: {},
    create: {
      email: "guest@expense-tracker.com",
      name: "Guest",
      password: "guest-password-not-used",
    },
  });

  console.log("Guest user created with ID:", guest.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });