import { Component, input } from '@angular/core';
import { ArtName } from './site-map';

/**
 * Ilustraciones de muestra del portal, con la paleta de la casa (esmeralda, menta y dorado) y
 * motivos de salud que se mueven: el sol respira, las hojas se mecen, los corazones laten y suben,
 * y una línea de pulso cruza el cielo. Son decorativas: se ocultan a los lectores de pantalla y,
 * con «reducir movimiento», quedan quietas. Sin `name`, dibuja el emblema de un tema con su icono.
 */
@Component({
  selector: 'app-art',
  host: { class: 'art', '[attr.data-art]': 'name() ?? "emblem"' },
  template: `
    @switch (name()) {
      @case ('community') {
        <svg viewBox="0 0 520 380" aria-hidden="true" focusable="false">
          <rect width="520" height="380" fill="#d1fae5" />
          <circle class="a-sun" cx="417" cy="73" r="40" fill="#fbbf24" />
          <path class="a-ecg" d="M24 96h70l12-26 16 52 14-40 10 14h90" fill="none" stroke="#047857" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M0 252C122 183 245 238 520 177v203H0Z" fill="#a7f3d0" />
          <path d="M0 309C138 241 285 289 520 237v143H0Z" fill="#6cc39a" />
          <g class="a-sway" style="transform-origin: 49px 282px">
            <path d="M49 282V98m0 48c-39-31-43-61-31-83 36 9 48 35 31 83m0 54c43-16 60-46 47-66-39 2-56 24-47 66" stroke="#065f46" stroke-width="6" fill="#34a37a" />
          </g>
          <rect x="166" y="236" width="191" height="17" rx="5" fill="#92400e" />
          <path d="M181 252v76m161-76v76" stroke="#92400e" stroke-width="12" />
          <circle cx="154" cy="142" r="29" fill="#b36c49" />
          <path d="M123 143c-12-48 57-53 61-2-14-8-26-16-34-25-6 14-14 22-27 27" fill="#14241d" />
          <path d="M112 226c-5-65 78-68 82-4l-18 33h-62Z" fill="#fbbf24" />
          <path d="m144 251-24 77m52-76 19 76" stroke="#064e3b" stroke-width="18" />
          <path d="m177 187 33 31 32-2" stroke="#b36c49" stroke-width="13" fill="none" stroke-linecap="round" />
          <circle cx="285" cy="116" r="29" fill="#dfb797" />
          <path d="M256 118c-5-50 65-45 59 2l-16-19-17 10Z" fill="#4d5b55" />
          <path d="M252 212c-6-73 76-76 78 2v31h-78Z" fill="#047857" />
          <path d="m260 161-32 54m89-48 30 58" stroke="#dfb797" stroke-width="13" fill="none" stroke-linecap="round" />
          <circle cx="403" cy="161" r="25" fill="#8a4e35" />
          <path d="M377 163c-10-48 63-46 56 2l-11-21c-22 13-26-5-34 14Z" fill="#022c22" />
          <path d="M371 241c-1-58 68-60 68-1l-4 22h-60Z" fill="#fef3c7" />
          <path d="m382 262-13 66m49-66 17 66" stroke="#b45309" stroke-width="17" />
          <path d="m377 199-34 28" stroke="#8a4e35" stroke-width="12" stroke-linecap="round" />
          <rect x="247" y="222" width="56" height="12" rx="3" fill="#fef3c7" />
          <g class="a-sway a-slow" style="transform-origin: 260px 222px">
            <path d="M260 222v-20m0 4c-16-10-17-20-7-24 13 5 16 14 7 24m0 0c17-10 24-4 21 3-8 7-16 8-21 5" stroke="#065f46" stroke-width="3" fill="#34a37a" />
          </g>
          <path class="a-float" d="M218 64c-9-6-12 3-6 8l6 6 6-6c6-5 3-14-6-8" fill="#b45309" />
          <path class="a-float a-late" d="M340 48c-7-5-10 2-5 6l5 5 5-5c5-4 2-11-5-6" fill="#047857" />
        </svg>
      }
      @case ('garden') {
        <svg viewBox="0 0 1000 420" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
          <rect width="1000" height="420" fill="#d1fae5" />
          <circle class="a-sun" cx="845" cy="70" r="47" fill="#fbbf24" />
          <path class="a-ecg" d="M560 92h90l14-30 18 60 16-46 12 16h110" fill="none" stroke="#047857" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M0 230C160 115 276 251 451 168S814 150 1000 201v219H0Z" fill="#a7f3d0" />
          <path d="M0 310C253 174 573 224 1000 252v168H0Z" fill="#6cc39a" />
          <g fill="#92400e" stroke="#b45309" stroke-width="7">
            <path d="m110 296 267-34 154 70-274 45Z" />
            <path d="m471 281 231-31 178 70-243 45Z" />
            <path d="m289 385 271-43 150 78H349Z" />
          </g>
          <g stroke="#064e3b" stroke-width="6" fill="#34a37a">
            <g class="a-sway" style="transform-origin: 230px 312px">
              <path d="M230 312v-62m0 32c-42 0-43-40-19-31 17 6 19 20 19 31m0-4c43 1 42-39 19-30-16 7-19 21-19 30" />
            </g>
            <g class="a-sway a-late" style="transform-origin: 330px 306px">
              <path d="M330 306v-61m0 35c-40-4-39-40-18-30 16 8 18 19 18 30m0-2c39-3 37-37 17-29-14 6-17 16-17 29" />
            </g>
            <g class="a-sway a-slow" style="transform-origin: 601px 299px">
              <path d="M601 299v-65m0 34c-40 2-48-34-22-29 20 4 22 18 22 29m0-3c42-1 42-33 20-29-17 4-20 16-20 29" />
            </g>
            <g class="a-sway" style="transform-origin: 723px 309px">
              <path d="M723 309v-58m0 31c-42-2-44-37-21-29 16 6 21 18 21 29m0 0c37-1 37-39 17-30-14 6-17 19-17 30" />
            </g>
          </g>
          <circle cx="491" cy="110" r="28" fill="#c18b68" />
          <path d="M451 183c0-58 75-59 79-2v56h-79Z" fill="#fef3c7" />
          <path d="m472 234-14 51m51-51 17 40" stroke="#064e3b" stroke-width="20" />
          <path d="m459 166-39 39m94-38 42 19" stroke="#c18b68" stroke-width="14" stroke-linecap="round" />
          <path d="M458 104c-7-33 54-43 62-2Z" fill="#b45309" />
          <path d="M444 105h89" stroke="#b45309" stroke-width="9" stroke-linecap="round" />
          <g fill="#047857">
            <ellipse class="a-sway a-slow" style="transform-origin: 62px 277px" cx="62" cy="181" rx="28" ry="51" />
            <ellipse class="a-sway" style="transform-origin: 956px 299px" cx="956" cy="217" rx="23" ry="44" />
          </g>
          <path d="M62 177v100m894-64v86" stroke="#064e3b" stroke-width="6" />
          <path class="a-float" d="M380 120c-10-7-14 3-7 9l7 7 7-7c7-6 3-16-7-9" fill="#b45309" />
        </svg>
      }
      @case ('mental') {
        <svg viewBox="0 0 520 360" aria-hidden="true" focusable="false">
          <rect width="520" height="360" fill="#d1fae5" />
          <circle class="a-sun" cx="375" cy="94" r="60" fill="#fde68a" />
          <path d="M0 290c135-99 337-116 520-47v117H0Z" fill="#a7f3d0" />
          <circle cx="192" cy="133" r="35" fill="#b36c49" />
          <path d="M157 134c-12-61 87-64 71 4-14-4-22-21-29-24-9 19-28 23-42 20" fill="#14241d" />
          <path d="M140 264c-3-96 108-106 112 0Z" fill="#047857" />
          <path d="m159 254 80 31 71-34" stroke="#b36c49" stroke-width="16" fill="none" stroke-linecap="round" />
          <circle cx="326" cy="175" r="28" fill="#e0b898" />
          <path d="M298 173c-12-51 68-49 61 1-17-5-22-16-29-20-7 10-17 16-32 19" fill="#4d5b55" />
          <path d="M284 285c1-74 88-79 92 0Z" fill="#fef3c7" />
          <g class="a-beat" style="transform-origin: 92px 112px">
            <path d="M92 91c-34-18-43 9-20 26l20 17 20-17c23-17 14-44-20-26" fill="#b45309" />
          </g>
          <g class="a-sway" style="transform-origin: 425px 273px">
            <path d="M425 273v-81m0 36c-36-5-33-42-15-29 13 9 15 17 15 29m0 5c33 0 42-38 20-30-15 6-20 16-20 30" stroke="#065f46" stroke-width="4" fill="#34a37a" />
          </g>
          <path class="a-float" d="M260 70c-8-6-11 2-5 7l5 5 5-5c6-5 3-12-5-7" fill="#047857" />
          <path class="a-float a-late" d="M150 50c-6-4-9 2-4 5l4 4 4-4c5-3 2-9-4-5" fill="#b45309" />
        </svg>
      }
      @case ('learn') {
        <svg viewBox="0 0 520 380" aria-hidden="true" focusable="false">
          <rect width="520" height="380" fill="#d1fae5" />
          <circle class="a-sun" cx="420" cy="80" r="42" fill="#fbbf24" />
          <path d="M0 290C150 236 330 270 520 226v154H0Z" fill="#a7f3d0" />
          <path d="M84 300 260 268l176 32v24L260 298 84 324Z" fill="#064e3b" />
          <path d="M96 292V146l164 28v122Z" fill="#ffffff" />
          <path d="M424 292V146l-164 28v122Z" fill="#fef3c7" />
          <path d="M260 174v122" stroke="#047857" stroke-width="4" />
          <path class="a-ecg" d="M114 214h40l9-20 12 38 10-28 8 10h46" fill="none" stroke="#047857" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M116 248l120 18M116 268l120 18" stroke="#a7f3d0" stroke-width="6" stroke-linecap="round" />
          <path d="M284 200l118-18M284 226l118-18M284 252l118-18" stroke="#fde68a" stroke-width="6" stroke-linecap="round" />
          <g class="a-sway" style="transform-origin: 260px 176px">
            <path d="M260 176v-70m0 30c-34-6-40-36-18-34 15 2 18 18 18 34m0-14c32-2 40-34 20-32-14 2-20 16-20 32" stroke="#065f46" stroke-width="5" fill="#34a37a" />
          </g>
          <path class="a-twinkle" d="M120 86l6 14 14 6-14 6-6 14-6-14-14-6 14-6Z" fill="#b45309" />
          <path class="a-twinkle a-late" d="M356 132l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#047857" />
          <path class="a-twinkle a-slow" d="M190 60l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#b45309" />
        </svg>
      }
      @default {
        <svg viewBox="0 0 520 380" aria-hidden="true" focusable="false">
          <rect width="520" height="380" fill="#d1fae5" />
          <path d="M0 300C150 250 330 290 520 246v134H0Z" fill="#a7f3d0" />
          <circle class="a-ring" cx="260" cy="170" r="92" fill="none" stroke="#047857" stroke-width="2" />
          <circle class="a-ring a-late" cx="260" cy="170" r="92" fill="none" stroke="#b45309" stroke-width="2" />
          <circle cx="260" cy="170" r="122" fill="none" stroke="#a7f3d0" stroke-width="2" stroke-dasharray="4 10" />
          <g class="a-orbit" style="transform-origin: 260px 170px">
            <circle cx="260" cy="48" r="9" fill="#fbbf24" stroke="#064e3b" stroke-width="3" />
            <circle cx="382" cy="170" r="6" fill="#047857" />
          </g>
          <circle cx="260" cy="170" r="74" fill="#047857" />
          <svg class="icon" x="216" y="126" width="88" height="88" viewBox="0 0 24 24" style="color: #ffffff; stroke-width: 1.6">
            <use [attr.href]="'/icons.svg#' + icon()" />
          </svg>
          <path class="a-ecg" d="M40 320h120l14-30 18 56 16-44 12 18h260" fill="none" stroke="#047857" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      }
    }
  `,
})
export class Art {
  readonly name = input<ArtName | undefined>(undefined);
  /** Icono del emblema, cuando no hay ilustración. */
  readonly icon = input('heart-pulse');
}
