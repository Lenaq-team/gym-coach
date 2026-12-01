export const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {Icon && (
        <div className="mb-4 text-zinc-600">
          <Icon className="w-10 h-10" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-zinc-400 mb-4 max-w-sm">{description}</p>
      )}
      {action}
    </div>
  )
}
