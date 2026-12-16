'use client'
import { motion } from 'framer-motion'

// 카드가 hover 될 때 위로 살짝 떠오르는 래퍼 (framer-motion, y: -5)
export default function Lift({
  children,
  className,
  style,
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <motion.div
      className={className}
      style={style}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
    >
      {children}
    </motion.div>
  )
}
