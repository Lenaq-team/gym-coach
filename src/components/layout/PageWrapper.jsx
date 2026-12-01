import { TopBar } from './TopBar'
import { BottomNav } from './BottomNav'
import { Sidebar } from './Sidebar'

export const PageWrapper = ({ title, children, showNav = true, containerClassName = 'md:max-w-5xl' }) => {
  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <Sidebar />
      <TopBar title={title} />
      <main className={`max-w-mobile mx-auto md:mx-0 md:ml-60 pt-14 md:pt-16 pb-20 md:pb-8 px-4 md:px-8 ${containerClassName}`}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  )
}
