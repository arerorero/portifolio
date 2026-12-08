// RF-26: links de contato. Esta é a única lista; a home e o rodapé leem daqui.
export type SocialKind = 'github' | 'linkedin' | 'email'

export interface SocialLink {
  kind: SocialKind
  label: string
  href: string
  /** Texto mostrado no rodapé. */
  text: string
  external: boolean
}

const EMAIL = 'filippograssano@gmail.com'

export const socialLinks: SocialLink[] = [
  {
    kind: 'github',
    label: 'GitHub',
    href: 'https://github.com/arerorero',
    text: 'GitHub',
    external: true,
  },
  {
    kind: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/filippo-grassano-a904a2249/',
    text: 'LinkedIn',
    external: true,
  },
  {
    kind: 'email',
    label: 'E-mail',
    href: `mailto:${EMAIL}`,
    text: 'Mail Me',
    external: false,
  },
]
