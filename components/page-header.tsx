interface PageHeaderProps {
  label: string
  title: string
  description?: string
}

export function PageHeader({ label, title, description }: PageHeaderProps) {
  return (
    <div className="page-header">
      <p className="text-sm font-medium tracking-wider uppercase text-primary-foreground/70 mb-4">
        {label}
      </p>
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground leading-tight mb-4 text-balance">
        {title}
      </h1>
      {description && (
        <p className="text-primary-foreground/80 text-base md:text-lg max-w-2xl">
          {description}
        </p>
      )}
    </div>
  )
}
