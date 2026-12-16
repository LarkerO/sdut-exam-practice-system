<template>
  <div
    role="status"
    class="flex flex-col items-center gap-3 px-4 py-6 text-center text-sm text-(--color-base--subtle)"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 152 104"
      class="h-24 w-36 text-primary"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2.5"
    >
      <ellipse
        cx="76"
        cy="93"
        rx="61"
        ry="5"
        fill="currentColor"
        opacity=".1"
        stroke="none"
      />
      <rect
        x="38"
        y="15"
        width="56"
        height="71"
        rx="7"
        transform="rotate(-12 66 50)"
        fill="currentColor"
        opacity=".2"
      />
      <rect
        x="48"
        y="9"
        width="56"
        height="74"
        rx="7"
        fill="var(--color-surface-0)"
      />
      <path d="M61 25h28M61 36h20M61 47h11M61 58h8" opacity=".55" />
      <path d="m112 75 15 15" stroke-width="8" />
      <circle
        cx="98"
        cy="61"
        r="20"
        fill="var(--color-surface-0)"
        stroke-width="4"
      />
      <circle
        cx="98"
        cy="61"
        r="17"
        fill="currentColor"
        stroke="none"
        opacity=".09"
      />
      <path
        d="M90 59v2m16-2v2m-12 7h8M23 30h10m-5-5v10m91-10h8m-4-4v8M20 69h5"
      />
    </svg>
    <p><slot /></p>
    <slot name="actions" />
  </div>
</template>
