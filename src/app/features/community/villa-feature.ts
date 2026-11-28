import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Art } from '../../shared/art';
import { Icon } from '../../shared/icon';

/** Bloque oscuro que presenta la Huerta Villa Juanita, en la portada y en Comunidad y territorio. */
@Component({
  selector: 'app-villa-feature',
  imports: [RouterLink, Art, Icon],
  template: `
    <section class="feature on-dark" aria-labelledby="villa-title">
      <div class="feature-text">
        <p class="eyebrow">Voces del territorio</p>
        <h2 id="villa-title">Huerta Villa Juanita</h2>
        <p>Sembrar, compartir saberes y recordar cómo empezó nuestra huerta.</p>
        <ul class="tags">
          <li>Siembra y tierra</li>
          <li>Memoria de mayores</li>
          <li>Salud mental</li>
        </ul>
        <p class="hero-actions">
          <a class="hero-cta" routerLink="/comunidad/villa-juanita">Conocer el proyecto<app-icon name="arrow-right" /></a>
        </p>
        <p class="feature-note">Ilustración de muestra. Ubicación y datos de participación pendientes.</p>
      </div>
      <div class="feature-art"><app-art name="garden" /></div>
    </section>
  `,
})
export class VillaFeature {}
