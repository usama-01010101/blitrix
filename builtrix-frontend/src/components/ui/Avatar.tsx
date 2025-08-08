type AvatarProps = {
  name: string
  size?: number
}

export default function Avatar({ name, size = 40 }: AvatarProps) {
  const initial = (name?.trim()?.[0] || '?').toUpperCase()
  const dimension = `${size}px`
  return (
    <div
      aria-label={`Avatar for ${name}`}
      className="inline-flex items-center justify-center rounded-full bg-[#184c74] text-white font-semibold select-none"
      style={{ width: dimension, height: dimension, fontSize: size * 0.45 }}
    >
      {initial}
    </div>
  )
}

