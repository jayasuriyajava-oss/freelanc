'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { User, Mail, MapPin, Calendar, Award, Edit3, Shield, Star, Zap } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/providers/auth-provider'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ACHIEVEMENTS = [
  { id: 'a1', title: 'Early Bird', description: 'Complete 5 tasks before 8 AM', icon: '🌅', unlocked: true, date: '2024-06-15' },
  { id: 'a2', title: 'Consistency Key', description: 'Maintain a 14-day streak', icon: '🔥', unlocked: true, date: '2024-07-01' },
  { id: 'a3', title: 'Goal Crusher', description: 'Complete 10 major goals', icon: '🎯', unlocked: false },
  { id: 'a4', title: 'Zen Master', description: 'Log 30 days of meditation', icon: '🧘', unlocked: false },
]

// ─── Component ───────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { user } = useAuth()

  // Fallback data
  const profile = {
    name: user?.name || 'Jane Doe',
    email: user?.email || 'jane@example.com',
    role: user?.role || 'user',
    avatar: user?.avatar || null,
    location: 'San Francisco, CA',
    joinedDate: 'January 2024',
    bio: 'Software engineer by day, aspiring marathon runner by night. Trying to build better habits one step at a time.',
    level: 12,
    xp: 3240,
    xpToNext: 4000,
  }

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-4xl"
    >
      {/* Header Profile Card */}
      <motion.div variants={FADE_IN_UP}>
        <Card className="overflow-hidden">
          {/* Cover Photo */}
          <div className="h-32 bg-gradient-to-r from-[var(--primary)] to-purple-500" />
          
          <CardBody className="px-6 pb-6 pt-0 relative">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end -mt-12 mb-4">
              {/* Avatar */}
              <div className="relative">
                <div className="size-24 rounded-full border-4 border-[var(--card)] bg-[var(--muted)] flex items-center justify-center overflow-hidden shrink-0">
                  {profile.avatar ? (
                    <Image src={profile.avatar} alt={profile.name} width={96} height={96} className="w-full h-full object-cover" />
                  ) : (
                    <User className="size-10 text-[var(--muted-foreground)]" />
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-amber-400 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-[var(--card)] flex items-center shadow-sm">
                  <Star className="size-3 mr-0.5 fill-black" />
                  Lvl {profile.level}
                </div>
              </div>
              
              {/* Basic Info & Actions */}
              <div className="flex-1 w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--foreground)]">{profile.name}</h1>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="flex items-center text-sm text-[var(--muted-foreground)] gap-1">
                      <Shield className="size-3.5" />
                      {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                    </span>
                    <span className="flex items-center text-sm text-[var(--muted-foreground)] gap-1">
                      <MapPin className="size-3.5" />
                      {profile.location}
                    </span>
                    <span className="flex items-center text-sm text-[var(--muted-foreground)] gap-1">
                      <Calendar className="size-3.5" />
                      Joined {profile.joinedDate}
                    </span>
                  </div>
                </div>
                <Link href="/profile/edit">
                  <Button variant="outline" size="sm" leadingIcon={<Edit3 className="size-4" />}>
                    Edit Profile
                  </Button>
                </Link>
              </div>
            </div>
            
            <p className="text-sm text-[var(--foreground)] leading-relaxed max-w-2xl">
              {profile.bio}
            </p>
          </CardBody>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: XP and Contact */}
        <motion.div variants={FADE_IN_UP} className="md:col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Zap className="size-4 text-orange-500" /> Progression</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">Level {profile.level}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">LifeQuest Hero</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[var(--foreground)]">{profile.xp.toLocaleString()} XP</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{(profile.xpToNext - profile.xp).toLocaleString()} to Next</p>
                </div>
              </div>
              <Progress value={profile.xp} max={profile.xpToNext} size="sm" variant="default" />
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Contact Information</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 bg-[var(--muted)] rounded-md text-[var(--muted-foreground)]">
                  <Mail className="size-4" />
                </div>
                <div>
                  <p className="text-xs text-[var(--muted-foreground)]">Email Address</p>
                  <p className="font-medium text-[var(--foreground)]">{profile.email}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Right Column: Achievements */}
        <motion.div variants={FADE_IN_UP} className="md:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Award className="size-4 text-[var(--primary)]" />
                  Achievements
                </CardTitle>
                <Badge variant="secondary">
                  {ACHIEVEMENTS.filter(a => a.unlocked).length} / {ACHIEVEMENTS.length}
                </Badge>
              </div>
            </CardHeader>
            <CardBody className="pt-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ACHIEVEMENTS.map((achievement) => (
                <div
                  key={achievement.id}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-[var(--radius-lg)] border",
                    achievement.unlocked 
                      ? "border-[var(--border)] bg-[var(--background)]" 
                      : "border-dashed border-[var(--border)] bg-[var(--muted)]/20 opacity-60 grayscale"
                  )}
                >
                  <div className="size-10 rounded-full bg-[var(--muted)] flex items-center justify-center text-xl shrink-0 shadow-sm border border-[var(--border)]">
                    {achievement.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">{achievement.title}</p>
                    <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mt-0.5 leading-tight">
                      {achievement.description}
                    </p>
                    {achievement.unlocked && (
                      <p className="text-[10px] text-[var(--primary)] mt-1.5 font-medium">
                        Unlocked on {new Date(achievement.date!).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
