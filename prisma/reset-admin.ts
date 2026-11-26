import { prisma } from "../src/lib/prisma"
import bcrypt from "bcryptjs"

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@stock-247.com"
  const password = process.env.ADMIN_PASSWORD || "password123"

  const hashedPassword = await bcrypt.hash(password, 10)

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash: hashedPassword,
      role: "ADMIN",
      status: "ACTIVE",
    },
    create: {
      email,
      name: "Stock247 Administrator",
      passwordHash: hashedPassword,
      role: "ADMIN",
      status: "ACTIVE",
    },
  })

  console.log("-----------------------------------------")
  console.log("✅ Admin account configured successfully:")
  console.log(`   Email:    ${admin.email}`)
  console.log(`   Password: ${password}`)
  console.log(`   Role:     ${admin.role}`)
  console.log(`   Status:   ${admin.status}`)
  console.log("-----------------------------------------")
}

main()
  .catch((e) => {
    console.error("❌ Failed to create/update admin:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
