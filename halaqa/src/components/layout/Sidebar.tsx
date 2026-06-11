'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Users, GraduationCap, CalendarCheck, BookOpen,
  Trophy, BarChart3, Bell, Settings, CreditCard, ChevronRight,
  LogOut, BookMarked,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

const roleLabels: Record<string, string> = {
  super_admin: 'مدير النظام',
  dar_admin: 'مدير الدار',
  sheikh: 'الشيخ',
  parent: 'ولي الأمر',
  student: 'الطالب',
}

const navItems = [
  { href: '/', label: 'الرئيسية', icon: LayoutDashboard },
  { href: '/circles', label: 'الحلقات', icon: Users },
  { href: '/students', label: 'الطلاب', icon: GraduationCap },
  { href: '/attendance', label: 'الحضور', icon: CalendarCheck },
  { href: '/memorization', label: 'الحفظ اليومي', icon: BookOpen },
  { href: '/honor', label: 'لوحة الشرف', icon: Trophy },
  { href: '/reports', label: 'التقارير', icon: BarChart3 },
  { href: '/notifications', label: 'الإشعارات', icon: Bell, badge: 3 },
  { href: '/settings', label: 'الإعدادات', icon: Settings },
  { href: '/subscription', label: 'الاشتراك', icon: CreditCard },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()

  function handleLogout() {
    logout()
    router.push('/login')
  }

  const initials = user?.nameAr?.split(' ').slice(0, 2).map(w => w[0]).join('') ?? 'م'

  return (
    <aside
      className={cn(
        'flex flex-col h-screen border-l border-border bg-background transition-all duration-200 shrink-0',
        collapsed ? 'w-16' : 'w-60'
      )}
      dir="rtl"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0F6E56] text-white shrink-0">
          <BookMarked size={16} strokeWidth={1.5} />
        </div>
        {!collapsed && (
          <span className="text-base font-medium text-foreground">حلقة</span>
        )}
        <button
          onClick={() => setCollapsed(p => !p)}
          className={cn('mr-auto p-1 rounded-lg hover:bg-[#E1F5EE] transition-colors', collapsed && 'mr-0 mx-auto')}
        >
          <ChevronRight size={16} strokeWidth={1.5} className={cn('transition-transform', collapsed ? 'rotate-180' : '')} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group',
                active
                  ? 'bg-[#E1F5EE] text-[#0F6E56] font-medium'
                  : 'text-muted-foreground hover:bg-[#E1F5EE] hover:text-foreground'
              )}
            >
              <Icon size={18} strokeWidth={1.5} className="shrink-0" />
              {!collapsed && (
                <span className="flex-1">{label}</span>
              )}
              {!collapsed && badge && (
                <Badge variant="default" className="h-5 min-w-5 text-[10px] px-1.5">
                  {badge}
                </Badge>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3">
        {user && (
          <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.nameAr}</p>
                <span className="text-xs text-muted-foreground">{roleLabels[user.role] ?? user.role}</span>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg hover:bg-[#E1F5EE] text-muted-foreground hover:text-foreground transition-colors"
                title="تسجيل الخروج"
              >
                <LogOut size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
