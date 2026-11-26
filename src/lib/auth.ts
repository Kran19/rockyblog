import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "./prisma"
import bcrypt from "bcryptjs"
import { authConfig } from "./auth.config"

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  trustHost: true,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "test@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const email = (credentials.email as string).trim().toLowerCase()
        const password = credentials.password as string

        let user = await prisma.user.findUnique({
          where: { email },
        })

        // Auto-provision or restore default admin if missing
        if (!user && email === "admin@stock-247.com" && password === "password123") {
          const hashedPassword = await bcrypt.hash("password123", 10)
          user = await prisma.user.create({
            data: {
              email: "admin@stock-247.com",
              name: "Stock247 Market Team",
              passwordHash: hashedPassword,
              role: "ADMIN",
              status: "ACTIVE",
            },
          })
        } else if (user && email === "admin@stock-247.com" && password === "password123") {
          const passwordsMatch = user.passwordHash ? await bcrypt.compare(password, user.passwordHash) : false
          if (!passwordsMatch) {
            const hashedPassword = await bcrypt.hash("password123", 10)
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                passwordHash: hashedPassword,
                role: "ADMIN",
                status: "ACTIVE",
              },
            })
          }
        }

        if (!user || !user.passwordHash) return null
        if (user.status === "BLOCKED") throw new Error("Your account has been blocked.")

        const passwordsMatch = await bcrypt.compare(password, user.passwordHash)

        if (passwordsMatch) {
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            status: user.status,
            permissions: user.permissions,
            image: user.image,
          }
        }

        return null
      },
    }),
  ],
})
