import { useState } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Building2, ArrowRight, Loader2, ShieldCheck } from "lucide-react"
import { Button } from "@/shared/components/ui/Button"
import { Input } from "@/shared/components/ui/Input"
import { ROUTES } from "@/config/routes"
import { ROLES } from "@/config/constants"
import { useAuthStore } from "@/shared/stores/auth.store"

// ── Zod validation schema ──
const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = (data: LoginFormValues) => {
    setIsLoading(true)
    // Simulate network request + mock JWT auth
    setTimeout(() => {
      // Mock: accept any valid form submission
      login({
        id: "usr_mock123",
        name: data.email.split("@")[0],
        email: data.email,
        role: ROLES.ADMIN,
      })
      localStorage.setItem("retailiq_access_token", "mock_jwt_token_" + Date.now())
      navigate(ROUTES.DASHBOARD)
    }, 1500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-[440px]"
      >
        <div className="bg-card border shadow-dialog rounded-2xl overflow-hidden relative z-10">
          {/* Top accent bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent" />

          <div className="p-8 sm:p-10">
            {/* Header */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center text-white mb-4 shadow-sm">
                <Building2 className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">RetailIQ</h1>
              <p className="text-sm text-muted-foreground mt-2">
                Predict. Explain. Decide.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground block">Corporate Email</label>
                  <Input
                    {...register("email")}
                    type="email"
                    placeholder="name@company.com"
                    className="h-11 bg-muted/50"
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-foreground block">Password</label>
                    <a href="#" className="text-xs font-medium text-primary hover:underline">Forgot password?</a>
                  </div>
                  <Input
                    {...register("password")}
                    type="password"
                    placeholder="••••••••"
                    className="h-11 bg-muted/50"
                    aria-invalid={!!errors.password}
                  />
                  {errors.password && (
                    <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full h-11 text-base shadow-sm" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>Sign In <ArrowRight className="h-4 w-4 ml-2" /></>
                )}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span>Enterprise Single Sign-On enabled</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()} RetailIQ Enterprise Platform. All rights reserved.
        </p>
      </motion.div>
    </div>
  )
}
