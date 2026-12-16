import { AVATARS, SPECS, type AssetSpec } from './specs.js'

export type SocialNetworkId = 'x' | 'linkedin' | 'discord' | 'discordBot' | 'reddit' | 'youtube' | 'github' | 'instagram' | 'tiktok'

export interface FieldLimit { label: string; limit: number }

export interface SocialNetworkInfo {
  label: string
  avatar: AssetSpec
  /** The network crops the picture to a circle. */
  avatarRound: boolean
  banner?: AssetSpec
  /** What the banner is called on this network; default "banner". */
  bannerLabel?: string
  /** Profile fields with a known character limit, by field key. */
  fields: Record<string, FieldLimit>
}

// Character limits as the networks' own edit forms enforce them. Written 2026-12 from the forms and help pages as known
// then, NOT re-checked online: a network changes them without notice, so recheck before relying on a limit that matters.
// Only limits that are stable and public are listed; a field missing here can still carry its own `limit`.
export const SOCIAL_NETWORKS: Record<SocialNetworkId, SocialNetworkInfo> = {
  x: {
    label: 'X', avatarRound: true, avatar: AVATARS.X, banner: SPECS.TWITTER_BANNER,
    fields: { bio: { label: 'Bio', limit: 160 }, name: { label: 'Name', limit: 50 }, location: { label: 'Location', limit: 30 } },
  },
  linkedin: {
    label: 'LinkedIn', avatarRound: false, avatar: AVATARS.LINKEDIN, banner: SPECS.LINKEDIN_BANNER,
    fields: { tagline: { label: 'Tagline', limit: 120 }, overview: { label: 'About (overview)', limit: 2000 } },
  },
  discord: {
    label: 'Discord server', avatarRound: true, avatar: AVATARS.DISCORD, banner: SPECS.DISCORD_BANNER,
    fields: { description: { label: 'Server description', limit: 120 } },
  },
  // A bot's profile: picture and banner on the Bot page of the developer portal, "About me" = the app's description.
  discordBot: {
    label: 'Discord bot', avatarRound: true, avatar: AVATARS.DISCORD, banner: SPECS.DISCORD_PROFILE_BANNER,
    fields: { about: { label: 'About me (app description)', limit: 400 } },
  },
  reddit: {
    label: 'Reddit', avatarRound: true, avatar: AVATARS.REDDIT, banner: SPECS.REDDIT_BANNER,
    fields: { description: { label: 'Community description', limit: 500 } },
  },
  youtube: {
    label: 'YouTube', avatarRound: true, avatar: AVATARS.YOUTUBE, banner: SPECS.YOUTUBE_BANNER,
    fields: { description: { label: 'Channel description', limit: 1000 } },
  },
  github: {
    label: 'GitHub', avatarRound: true, avatar: AVATARS.GITHUB, banner: SPECS.GITHUB_SOCIAL_PREVIEW, bannerLabel: 'social preview (link cards; GitHub profiles have no banner)',
    fields: { bio: { label: 'Profile / organization bio', limit: 160 }, repoDescription: { label: 'Repository description', limit: 350 } },
  },
  instagram: { label: 'Instagram', avatarRound: true, avatar: AVATARS.INSTAGRAM, fields: { bio: { label: 'Bio', limit: 150 }, name: { label: 'Name', limit: 30 } } },
  // 80 for most accounts; TikTok gives some accounts more: a text can override it with its own `limit`.
  tiktok: { label: 'TikTok', avatarRound: true, avatar: AVATARS.TIKTOK, fields: { bio: { label: 'Bio', limit: 80 } } },
}

/** Who the profile is on a network. Which fields count depends on the network: see `profileLinks`. */
export interface SocialIds {
  /** Handle, slug or sub name, with or without `@` / `r/`. */
  handle?: string
  /** LinkedIn: numeric company id (admin URLs only take it). YouTube: channel id `UC...` (Studio URLs only take it).
   *  Discord bot: application id. */
  id?: string
  /** Discord: invite code or full invite URL. */
  invite?: string
  /** GitHub: `user` for a personal account (default `org`); only changes the edit URL. */
  owner?: 'org' | 'user'
}

export interface ProfileLinks {
  /** The public page. */
  view?: string
  /** The settings page where logo, banner and texts are changed. */
  edit?: string
  /** Where the texts per language are edited, when it differs from `edit`. */
  editTexts?: string
  /** Where to go when the network has no stable edit URL. */
  editHint?: string
}

const clean = (handle: string) => handle.replace(/^@/, '').replace(/^\/?r\//, '').replace(/^\/|\/$/g, '')
const enc = encodeURIComponent

// The patterns known and stable (2026-12); the others (TikTok edit, Discord edit) have none and give a hint instead.
const LINKS: Record<SocialNetworkId, (ids: SocialIds) => ProfileLinks> = {
  x: ({ handle }) => ({ ...(handle && { view: `https://x.com/${enc(clean(handle))}` }), edit: 'https://x.com/settings/profile' }),
  linkedin: ({ handle, id }) => ({
    ...(handle && { view: `https://www.linkedin.com/company/${enc(clean(handle))}/` }),
    ...(id && { edit: `https://www.linkedin.com/company/${enc(id)}/admin/edit/`, editTexts: `https://www.linkedin.com/company/${enc(id)}/admin/edit/?editPageActiveTab=manageLanguages` }),
  }),
  youtube: ({ handle, id }) => ({
    ...(handle && { view: `https://youtube.com/@${enc(clean(handle))}` }),
    // Without the channel id, Studio opens the signed-in channel: no direct edit page, so a hint.
    ...(id
      ? { edit: `https://studio.youtube.com/channel/${enc(id)}/editing/profile` }
      : { edit: 'https://studio.youtube.com', editHint: 'Customization > Profile in Studio' }),
  }),
  reddit: ({ handle }) => handle
    ? { view: `https://reddit.com/r/${enc(clean(handle))}`, edit: `https://www.reddit.com/mod/${enc(clean(handle))}/settings` }
    : {},
  discord: ({ invite }) => ({
    ...(invite && { view: /^https?:/.test(invite) ? invite : `https://discord.gg/${enc(invite)}` }),
    editHint: 'Server settings in the app',
  }),
  discordBot: ({ id }) => id
    ? { edit: `https://discord.com/developers/applications/${enc(id)}/bot`, editTexts: `https://discord.com/developers/applications/${enc(id)}/information` }
    : { edit: 'https://discord.com/developers/applications', editHint: 'your app > Bot (picture, banner), General Information (description)' },
  github: ({ handle, owner }) => handle
    ? { view: `https://github.com/${enc(clean(handle))}`, edit: owner === 'user' ? 'https://github.com/settings/profile' : `https://github.com/organizations/${enc(clean(handle))}/settings/profile` }
    : {},
  instagram: ({ handle }) => ({ ...(handle && { view: `https://instagram.com/${enc(clean(handle))}` }), edit: 'https://www.instagram.com/accounts/edit/' }),
  tiktok: ({ handle }) => ({ ...(handle && { view: `https://tiktok.com/@${enc(clean(handle))}` }), editHint: 'Edit profile on your profile page, in the app or on the web' }),
}

/** The links built from the ids. */
export function buildLinks(network: SocialNetworkId, ids: SocialIds): ProfileLinks {
  return LINKS[network](ids)
}

/** Image path or data/http URL; paths are inlined in the preview page. */
export interface SocialImages { avatar?: string; banner?: string }

/** One text to paste into a profile field, in each language. */
export interface SocialText {
  /** Key in `SOCIAL_NETWORKS[network].fields`: gives the label and the limit. */
  field?: string
  /** Shown name of the field; default: the known field's label. */
  label?: string
  /** Character limit; default: the known field's limit. */
  limit?: number
  /** The text per language code (`en`, `fr`…). */
  values: Record<string, string>
}

/** Everything about one network's profile: its images, who it is, the links and the texts. */
export interface SocialProfile extends SocialImages, SocialIds {
  /** An explicit URL always wins over the built one. */
  view?: string
  edit?: string
  editTexts?: string
  editHint?: string
  /** Shown under the network's title, e.g. "Needs boost level 2". */
  note?: string
  texts?: SocialText[]
}

/** The links of a profile: the built ones, overridden by the explicit URLs. */
export function profileLinks(network: SocialNetworkId, profile: SocialProfile): ProfileLinks {
  const built = buildLinks(network, profile)
  const explicit = Object.fromEntries((['view', 'edit', 'editTexts', 'editHint'] as const).filter((k) => profile[k]).map((k) => [k, profile[k]]))
  return { ...built, ...explicit }
}

/** The label and limit of a text, from the text itself or from the network's known field. */
export function resolveText(network: SocialNetworkId, text: SocialText): { label: string; limit?: number } {
  const known = text.field ? SOCIAL_NETWORKS[network].fields[text.field] : undefined
  return { label: text.label ?? known?.label ?? text.field ?? 'Text', limit: text.limit ?? known?.limit }
}

/** Length as the networks count it: one per character, emoji and accents included. */
export function textLength(text: string): number {
  return [...text].length
}

/** The texts over their limit, one line each; empty when everything fits. */
export function overLimit(profiles: Partial<Record<SocialNetworkId, SocialProfile>>): string[] {
  return (Object.entries(profiles) as [SocialNetworkId, SocialProfile][]).flatMap(([network, profile]) =>
    (profile.texts ?? []).flatMap((text) => {
      const { label, limit } = resolveText(network, text)
      return Object.entries(text.values)
        .filter(([, value]) => limit !== undefined && textLength(value) > limit)
        .map(([lang, value]) => `${SOCIAL_NETWORKS[network].label} ${label} (${lang}): ${textLength(value)} > ${limit}`)
    }))
}

/** Throws when a text is over its limit: call it before generating, so a bad text never ships. */
export function assertLimits(profiles: Partial<Record<SocialNetworkId, SocialProfile>>): void {
  const over = overLimit(profiles)
  if (over.length) throw new Error(`Social texts over their limit:\n  ${over.join('\n  ')}`)
}
