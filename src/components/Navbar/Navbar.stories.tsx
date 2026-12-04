import type { Meta, StoryObj } from '@storybook/react-vite'
import { Search as SearchIcon } from 'lucide-react'
import { Navbar, NavbarLink } from './Navbar'
import { Avatar } from '@/components/Avatar'

const meta: Meta<typeof Navbar> = {
  title: 'Navigation/Navbar',
  component: Navbar,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
}
export default meta

type Story = StoryObj<typeof Navbar>

export const Playground: Story = {
  render: () => (
    <Navbar
      brand={<span className="text-title-small font-semibold text-text-primary">anm</span>}
      actions={
        <>
          <button
            type="button"
            aria-label="Search"
            className="inline-flex size-24px items-center justify-center rounded-xs text-icon-muted outline-none transition-colors hover:text-text-primary focus-visible:focus-ring"
          >
            <SearchIcon className="size-20px" />
          </button>
          <Avatar initials="IK" size="md" />
        </>
      }
    >
      <NavbarLink href="#" active>
        Dashboard
      </NavbarLink>
      <NavbarLink href="#">Transactions</NavbarLink>
      <NavbarLink href="#">Reports</NavbarLink>
    </Navbar>
  ),
}
