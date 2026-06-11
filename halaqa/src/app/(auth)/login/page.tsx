'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookMarked, Eye, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/store/auth.store'
import type { Role } from '@/types'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
})

type LoginForm = z.infer<typeof loginSchema>

const roleOptions: { role: Role; label: string; email: string }[] = [
  { role: 'super_admin', label: 'مدير النظام', email: 'admin@halaqa.com' },
  { role: 'dar_admin', label: 'مدير الدار', email: 'daradmin@halaqa.com' },
  { role: 'sheikh', label: 'الشيخ', email: 'sheikh@halaqa.com' },
  { role: 'parent', label: 'ولي الأمر', email: 'parent@halaqa.com' },
  { role: 'student', label: 'الطالب', email: 'student@halaqa.com' },
]

export default function LoginPage() {
  const router = useRouter()
  const { login, loginAsRole } = useAuthStore()
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  function onSubmit(data: LoginForm) {
    const ok = login(data.email, data.password)
    if (ok) {
      router.push('/')
    } else {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
    }
  }

  function handleRoleLogin(role: Role) {
    loginAsRole(role)
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0F6E56] text-white">
            <BookMarked size={28} strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-medium text-white">حلقة</h1>
            <p className="text-sm text-zinc-400 mt-1">نظام إدارة دور تحفيظ القرآن الكريم</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-base font-medium text-white mb-6">تسجيل الدخول</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-zinc-300">البريد الإلكتروني</Label>
              <Input
                {...register('email')}
                type="email"
                placeholder="example@halaqa.com"
                className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
                dir="ltr"
              />
              {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-zinc-300">كلمة المرور</Label>
              <div className="relative">
                <Input
                  {...register('password')}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 pe-10"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPass ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="rounded-lg bg-red-950 border border-red-800 px-3 py-2 text-sm text-red-400">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              تسجيل الدخول
            </Button>
          </form>

          {/* Role Switcher */}
          <div className="mt-6">
            <p className="text-xs text-zinc-500 text-center mb-3">أو سجّل دخول سريع بدور</p>
            <div className="grid grid-cols-5 gap-1.5">
              {roleOptions.map(({ role, label, email }) => (
                <button
                  key={role}
                  onClick={() => {
                    setValue('email', email)
                    setValue('password', 'password')
                    handleRoleLogin(role)
                  }}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-2.5 text-center transition-colors hover:border-[#0F6E56] hover:bg-zinc-750'
                  )}
                >
                  <span className="text-[10px] text-zinc-300 leading-tight">{label}</span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-zinc-600 text-center mt-2">كلمة المرور: password</p>
          </div>
        </div>
      </div>
    </div>
  )
}
