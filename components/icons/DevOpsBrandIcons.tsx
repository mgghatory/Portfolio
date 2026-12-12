import type { SVGProps } from "react"

export type BrandIconProps = SVGProps<SVGSVGElement>

const baseProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true,
} as const

export function AwsMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M5.5 14.5c4.2 3.2 9.4 3.2 13.5.3M17.2 13.4l2.3.5-.6 2.3M7.5 11.2V7.8m0 1.7h2.2M11.6 7.8l.9 3.4.9-2.7.9 2.7.9-3.4M17.4 8.2c-.8-.6-2.1-.4-2.1.5 0 .9 2.2.7 2.2 1.7 0 .9-1.4 1.1-2.3.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AzureMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M11.2 4 4.5 17.5h4.2l3.8-8.6L16.3 18l-8.6 1.5h11.8L13.8 4h-2.6Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function GcpMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M12 4.5 6.2 7.8v6.7L12 18l5.8-3.5V7.8L12 4.5Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11.2" r="2.3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function KubernetesMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <polygon
        points="12 3 19.2 7.2 20.6 15.2 15.5 20.8 8.5 20.8 3.4 15.2 4.8 7.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 5v4.3M18.3 8.8l-3.8 2M16.2 17.8l-2.6-3.4M7.8 17.8l2.6-3.4M5.7 8.8l3.8 2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function DockerMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M3.5 13.5h14.3c1.5 0 2.6-.9 3.1-2.2-1-.6-2.2-.6-3 .2M6.2 10.5h2.2v2.8H6.2zm2.8 0h2.2v2.8H9zm2.8 0H14v2.8h-2.2zm-2.8-3h2.2v2.8H9zm2.8 0H14v2.8h-2.2zM3.8 13.6c.4 3.4 3.1 5.6 7.4 5.6 4.4 0 7.7-2.2 8.7-5.7"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ArgoCdMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 13.5c0-2.7 1.6-4.8 3.5-4.8s3.5 2.1 3.5 4.8M8 14.2c1.2 1.2 2.5 1.8 4 1.8s2.8-.6 4-1.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10.4" cy="11.2" r=".8" fill="currentColor" />
      <circle cx="13.6" cy="11.2" r=".8" fill="currentColor" />
    </svg>
  )
}

export function TerraformMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="m4.5 5 5.2 3v5.5l-5.2-3V5Zm6.6 3.7 5.2 3v5.5l-5.2-3V8.7Zm6.5-3.7v5.5l-1.3.8V5.8L17.6 5ZM11.1 15l5.2 3v3.5l-5.2-3V15Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AnsibleMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m8.2 16.5 3.8-9.5 3.9 9.5-5.8-4.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HelmMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="6.8" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 3v2.3M12 18.7V21M3 12h2.3M18.7 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function GithubActionsMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="7" cy="7" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17" cy="7" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="17.2" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9.4 7h5.2M8.4 9l2.4 6M15.6 9l-2.4 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function JenkinsMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9.5 10.5c0-1.5 1.1-2.6 2.5-2.6s2.5 1.1 2.5 2.6v1.2c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5v-1.2Zm-1.5 6.8 4-1.6 4 1.6"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PrometheusMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M12 4.2c1.2 1.8.8 3.2 2.2 4.5 1.1 1 1.6 2.4 1.2 4.1-.4 1.5-1.7 2.6-3.4 2.6s-3-1.1-3.4-2.6c-.4-1.7.1-3.1 1.2-4.1 1.4-1.3 1-2.7 2.2-4.5ZM8.5 18.2h7M9.8 20.2h4.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function GrafanaMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M12 4.2c4.3 0 7.8 3.5 7.8 7.8 0 4.3-3.5 7.8-7.8 7.8-3.8 0-6.8-2.8-6.8-6.4 0-3 2.3-5.3 5.2-5.3 2.3 0 4.1 1.7 4.1 3.9 0 1.8-1.3 3.1-3 3.1-1.3 0-2.3-1-2.3-2.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function TrivyMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M12 3.8 4.8 7v5.3c0 4.1 3 7.5 7.2 8.4 4.2-.9 7.2-4.3 7.2-8.4V7L12 3.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m9.2 12.2 2 2 3.8-4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LinuxMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path
        d="M6.2 7.5 10.5 12l-4.3 4.5M12 16.5h5.8M4 5.2h16v13.6H4z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function VmwareMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <rect x="4.5" y="4.5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="10.5" y="10.5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function PostgresMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <ellipse cx="12" cy="6.8" rx="6.5" ry="2.6" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M5.5 6.8v10.2c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V6.8M5.5 11.9c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  )
}

export function NextJsMark(props: BrandIconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="8.4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9 15.8V8.4l7 9M15 8.4v4.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
