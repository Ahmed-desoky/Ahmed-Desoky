'use client'
import React from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Bell, Search, Moon, Sun, LogOut, User } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/store/auth.store'

const pageTitles: Record<string, string> = {
  '/': 'الرئيسية',
  '/circles': 'الحلقات',
  '/students': 'الطلاب',
  '/attendance': 'الحضور',
  '/memorization': 'الحفظ اليومي',
  '/honor': 'لوحة الشرف',
  '/reports': 'التقارير',
  '/notifications': 'الإشعارات',
  '/settings': 'الإعدادات',
  '/subscription': 'الاشتراك',
}

export default function Topbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const { theme, setTheme } = useTheme()

  const title = pageTitles[pathname] ?? 'حلقة'
  const initials = user?.nameAr?.split(' ').slice(0, 2).map(w => w[0]).join('') ?? 'م'

  function handleLogout() {
    logout()
    router.push('/login')
  }

  return (
    <header className="h-14 border-b border-border flex items-center px-6 gap-4 bg-background" dir="rtl">
      <h1 className="text-base font-medium text-foreground flex-1">{title}</h1>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Search size={16} strokeWidth={1.5} />
        </Button>

        <Button variant="ghost" size="icon" className="h-8 w-8 relative">
          <Bell size={16} strokeWidth={1.5} />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#0F6E56]" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="rounded-full">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>{user?.nameAr}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/settings')}>
              <User size={14} strokeWidth={1.5} />
              الملف الشخصي
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600 hover:text-red-600">
              <LogOut size={14} strokeWidth={1.5} />
              تسجيل الخروج
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
