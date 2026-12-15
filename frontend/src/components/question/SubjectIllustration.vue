<script setup lang="ts">
defineProps<{ subject: string }>()
</script>

<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 120 80"
    fill="none"
    stroke="currentColor"
    stroke-width="1.55"
    stroke-linecap="round"
    stroke-linejoin="round"
    style="color: color-mix(in srgb, var(--book-accent) 45%, var(--color-base))"
  >
    <g v-if="subject === 'ai'">
      <circle cx="59" cy="40" r="34" stroke-dasharray="2 5" opacity=".45" />
      <path
        class="wash"
        d="M58 17C58 7 44 7 42 17Q30 18 31 30C21 34 22 47 30 51Q29 62 41 63C44 73 58 72 58 62Z"
      />
      <path
        d="M42 17Q41 24 48 26M31 30Q40 29 40 37M30 51Q33 45 40 47M41 63Q39 55 47 54M58 33Q48 31 48 41Q48 48 58 47"
      />
      <rect class="wash" x="65" y="29" width="21" height="22" rx="3" />
      <path
        d="M71 35H80V45H71ZM70 29V20L64 14M80 29V16M86 34H93L99 28M86 45H96M70 51V59L64 65M80 51V63M65 36H58M65 44H58"
      />
      <g class="ink">
        <circle cx="64" cy="14" r="2" />
        <circle cx="80" cy="14" r="2" />
        <circle cx="100" cy="27" r="2" />
        <circle cx="98" cy="45" r="2" />
        <circle cx="64" cy="65" r="2" />
        <circle cx="80" cy="65" r="2" />
      </g>
    </g>
    <g v-else-if="subject === 'law'">
      <path
        class="wash"
        d="M33 58Q30 58 30 63T33 68H85V58ZM17 40Q30 58 43 40ZM73 40Q86 58 99 40Z"
      />
      <path
        d="M84 61H36M36 65H57M68 61V72L73 69L78 72V61M48 58L53 53H63L68 58M56 53L57 25M60 53L59 25M58 16V10M25 22Q33 23 43 20L54 20M62 20H73Q83 23 91 22M18 40L30 22L42 40M74 40L86 22L98 40"
      />
      <circle cx="58" cy="20" r="4" />
      <path
        d="M44 30H47M69 30H72M43 11V15M41 13H45M73 11V15M71 13H75"
        opacity=".6"
      />
    </g>
    <g v-else-if="subject === 'chemistry'">
      <path class="wash" d="M42 44Q50 40 59 45T77 44A18 18 0 1 1 42 44Z" />
      <path
        d="M53 13H66V17H53ZM55 17V31A18 18 0 1 0 64 31V17M28 65V10Q30 7 32 10V65M22 65H89V69H22ZM23 23H47L54 20M47 23L54 26M68 23H76M79 65V44H92V65M77 44H94M80 53H91M80 58H84M43 28V37"
      />
      <path class="wash" d="M79 53H92V65H79Z" />
      <circle cx="53" cy="53" r="3" />
      <circle cx="62" cy="38" r="2" />
      <circle cx="66" cy="57" r="1.5" />
      <g opacity=".7">
        <path d="M85 19L94 14M87 24L99 29M82 27L80 33" />
        <circle cx="83" cy="22" r="5" />
        <circle cx="97" cy="12" r="3" />
        <circle cx="102" cy="30" r="3" />
        <circle cx="79" cy="36" r="3" />
      </g>
    </g>
    <g v-else-if="subject === 'computer'">
      <rect class="wash" x="26" y="11" width="64" height="43" rx="5" />
      <rect x="32" y="16" width="52" height="30" rx="3" />
      <path
        d="M40 24L45 28L40 32M49 32H56M40 38H62M67 38H72M69 50H76M81 50H82M48 54L46 60M68 54L70 60M37 60H79L88 69H28ZM39 63H42M46 63H49M53 63H56M60 63H63M67 63H70M74 63H77M45 66H71"
      />
      <path opacity=".65" d="M90 27H99V37H105M90 45H98M26 40H18V29M26 21H13" />
      <circle cx="106" cy="37" r="2" />
      <circle cx="100" cy="45" r="2" />
      <circle cx="18" cy="27" r="2" />
      <circle cx="11" cy="21" r="2" />
    </g>
    <g v-else-if="subject === 'information'">
      <g transform="rotate(-32 61 33)">
        <rect class="wash" x="51" y="21" width="20" height="24" rx="4" />
        <path
          d="M51 33H45M71 33H77M19 25H45V41H19ZM77 25H103V41H77ZM61 45V51M50 51H72Q61 66 50 51Z"
        />
        <path
          opacity=".7"
          d="M19 33H45M77 33H103M28 25V41M36 25V41M86 25V41M94 25V41M56 27H66M56 31H62"
        />
        <path d="M55 62Q61 66 67 62M51 67Q61 74 71 67" />
      </g>
      <path class="wash" d="M12 72Q33 51 64 67L74 73" />
      <path
        opacity=".6"
        d="M23 72Q35 61 51 72M37 12V20M33 16H41M96 34V40M93 37H99"
      />
    </g>
    <g v-else-if="subject === 'civics'">
      <path
        class="wash"
        d="M26 32L58 11L90 32ZM32 36H84V40H32ZM28 61H88V66H28Z"
      />
      <path
        d="M40 28L58 16L76 28ZM36 40V57H43V40M55 40V57H62V40M74 40V57H81V40M32 61V57H85V61M22 66H92M26 58Q15 48 16 32M21 51Q13 50 11 42Q19 43 21 51ZM17 41Q23 39 24 32Q18 33 17 41ZM91 57Q100 46 100 32M96 50Q103 49 106 42Q99 42 96 50ZM99 41Q93 39 92 32Q98 33 99 41Z"
      />
    </g>
    <g v-else-if="subject === 'algebra'">
      <path class="wash" d="M14 42L57 21L104 38L61 60Z" />
      <path
        opacity=".55"
        d="M29 35L76 52M43 28L90 45M29 48L73 27M45 54L88 32M79 20V51L56 63V50"
        stroke-dasharray="3 3"
      />
      <path
        d="M56 65V8L52 14M56 8L60 14M56 50L108 50L102 46M108 50L102 54M56 50L23 69L26 63M23 69H30"
      />
      <path stroke-width="2.5" d="M56 50L79 20L72 23M79 20L78 28" />
      <path
        d="M26 10H22V25H26M39 10H43V25H39M28 14H30M35 14H37M28 21H30M35 21H37"
      />
    </g>
    <g v-else-if="subject === 'english'">
      <circle class="wash" cx="48" cy="34" r="21" />
      <g transform="rotate(23 48 34)">
        <ellipse cx="48" cy="34" rx="10" ry="21" />
        <path
          d="M27 34H69M30 23Q48 28 66 23M30 45Q48 40 66 45M48 5V13M48 55V63M48 7A27 27 0 0 0 48 61"
        />
      </g>
      <path
        d="M47 61V66L34 70H62L51 66V61M75 26L82 10L89 26M78 21H86M93 18Q102 15 100 26V21Q90 20 93 25Q96 28 100 24"
      />
      <path class="wash" d="M71 54L94 31Q98 28 102 35L79 62L65 68Z" />
      <path d="M71 54L79 62M65 68L73 60M90 35L98 42" />
    </g>
    <g v-else-if="subject === 'chinese'">
      <path class="wash" d="M24 29Q30 20 48 23T78 21V59Q65 64 47 60T24 67Z" />
      <path
        d="M24 29Q17 26 17 32V67Q17 73 25 70T24 64M78 21Q85 19 85 24V57Q85 60 78 59M33 32V48M40 30V39M47 32V52M54 33V46M61 32V39M32 54H37V59H32Z"
      />
      <g transform="rotate(36 78 34)">
        <path
          class="wash"
          d="M75 4Q78 0 81 4V40H75ZM75 40Q69 47 77 59Q77 54 81 50Q85 45 81 40Z"
        />
        <path d="M75 10H81M75 35H81M78 43L77 51" />
      </g>
      <path d="M94 42L103 35L109 42M90 49L98 42L108 52" opacity=".55" />
    </g>
    <g v-else-if="subject === 'math'">
      <path class="wash" d="M42 44Q54 12 66 44T90 44Z" />
      <path
        d="M13 44H107L101 40M107 44L101 48M42 69V9L38 15M42 9L46 15M18 44Q30 76 42 44T66 44T90 44Q96 28 104 28"
      />
      <path stroke-dasharray="2 4" d="M54 28V44M78 44V60M42 28H54M42 60H78" />
      <path d="M78 14V11H61L70 20L61 29H78V26M86 14H97M86 19H97" />
      <circle class="ink" cx="54" cy="28" r="2" />
      <circle class="ink" cx="78" cy="60" r="2" />
    </g>
    <g v-else-if="subject === 'politics'">
      <circle class="wash" cx="59" cy="37" r="26" />
      <ellipse cx="59" cy="37" rx="13" ry="26" />
      <path d="M33 37H85M59 11V63M38 22Q59 32 80 22M38 52Q59 42 80 52" />
      <path
        d="M39 66Q16 57 20 27M26 54Q13 52 12 43Q23 44 26 54ZM21 43Q31 40 29 31Q20 34 21 43ZM20 31Q10 27 14 17Q23 22 20 31ZM79 66Q102 57 98 27M92 54Q105 52 106 43Q95 44 92 54ZM97 43Q87 40 89 31Q98 34 97 43ZM98 31Q108 27 104 17Q95 22 98 31Z"
      />
    </g>
    <g v-else>
      <path
        class="wash"
        d="M23 20Q39 15 58 25Q77 15 93 20V59Q77 54 58 64Q39 54 23 59Z"
      />
      <path
        d="M58 25V64M23 26L17 27V65Q38 60 58 68Q78 60 99 65V27L93 26M31 29Q40 28 50 33M31 37Q40 36 50 41M31 45Q40 44 46 47M66 33L73 30M66 41L85 37M66 49L79 46"
      />
      <path class="ink" d="M76 19V33L80 29L84 33V19Z" />
    </g>
  </svg>
</template>

<style scoped>
.wash {
  fill: currentColor;
  fill-opacity: 0.15;
}
.ink {
  fill: currentColor;
}
</style>
