'use client'

import { cn } from '@/lib/utils'
import { UserRole } from '@/lib/types'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  CheckSquare,
  FileText,
  Briefcase,
  UserCog,
  Settings,
} from 'lucide-react'

interface MenuItem {
  title: string
  href: string
  icon: React.ReactNode
  roles: UserRole[]
}

const menuItems: MenuItem[] = [
  // Admin Menu
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Manajemen Siswa',
    href: '/admin/siswa',
    icon: <GraduationCap className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Manajemen Guru',
    href: '/admin/guru',
    icon: <Users className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Manajemen DUDI',
    href: '/admin/dudi',
    icon: <Building2 className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Penempatan Magang',
    href: '/admin/penempatan',
    icon: <Briefcase className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Logbook',
    href: '/admin/logbook',
    icon: <BookOpen className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Manajemen User',
    href: '/admin/users',
    icon: <UserCog className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    title: 'Pengaturan Sekolah',
    href: '/admin/pengaturan',
    icon: <Settings className="h-5 w-5" />,
    roles: ['admin'],
  },

  // Guru Menu
  {
    title: 'Dashboard',
    href: '/guru/dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
    roles: ['guru'],
  },
  {
    title: 'Siswa Magang',
    href: '/guru/siswa-magang',
    icon: <Briefcase className="h-5 w-5" />,
    roles: ['guru'],
  },
  {
    title: 'Approval Jurnal',
    href: '/guru/approval-jurnal',
    icon: <CheckSquare className="h-5 w-5" />,
    roles: ['guru'],
  },
  // Siswa Menu
  {
    title: 'Dashboard',
    href: '/siswa/dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
    roles: ['siswa'],
  },
  {
    title: 'Jurnal Magang',
    href: '/siswa/jurnal',
    icon: <BookOpen className="h-5 w-5" />,
    roles: ['siswa'],
  },
  {
    title: 'Magang Saya',
    href: '/siswa/magang',
    icon: <FileText className="h-5 w-5" />,
    roles: ['siswa'],
  },
]

interface SidebarProps {
  role: UserRole
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()

  const filteredMenu = menuItems.filter(item => item.roles.includes(role))

  return (
    <aside className="w-64 bg-white border-r h-[calc(100vh-4rem)] sticky top-16">
      <nav className="p-4 space-y-2">
        {filteredMenu.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              )}
            >
              {item.icon}
              <span className="font-medium">{item.title}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}