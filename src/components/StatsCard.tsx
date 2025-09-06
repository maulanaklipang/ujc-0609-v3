
import { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  title: string
  value: string
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  className?: string
}

export function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendUp,
  className 
}: StatsCardProps) {
  return (
    <Card className={cn(
      "relative overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-modern-lg text-white border-0",
      className
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-3 flex-1 min-w-0">
            <p className="text-sm font-semibold text-white/90 truncate">
              {title}
            </p>
            <p className="text-2xl font-bold tracking-tight text-white truncate">
              {value}
            </p>
            {trend && (
              <p className={cn(
                "text-xs font-medium flex items-center gap-2 text-white/80"
              )}>
                <span className={cn(
                  "inline-block w-2 h-2 rounded-full bg-white/70"
                )}></span>
                <span className="truncate">{trend}</span>
              </p>
            )}
          </div>
          <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm flex-shrink-0 ml-4">
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-white/5 rounded-full blur-xl"></div>
      </CardContent>
    </Card>
  )
}
