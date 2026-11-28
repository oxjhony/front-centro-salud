import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon';
import { Reveal, RevealText } from '../../shared/reveal';
import { TOPIC_GROUPS, TOPICS } from '../../shared/site-map';

/** Índice temático: los trece temas en sus tres grupos, y las entradas de saberes y territorio. */
@Component({
  selector: 'app-topics',
  imports: [RouterLink, Icon, Reveal, RevealText],
  template: `
    <header class="page-head" appReveal>
      <p class="eyebrow reveal-item">Índice temático</p>
      <h1><app-reveal-text text="Temas de salud" /></h1>
      <p class="lead"><app-reveal-text text="Diferentes entradas hacia un mismo conocimiento. Elige un tema para ver lo que el Centro ha publicado sobre él." /></p>
    </header>

    @for (group of groups; track group.id) {
      <section [attr.aria-labelledby]="'group-' + group.id">
        <h2 class="group-title" [id]="'group-' + group.id">{{ group.title }}</h2>
        <ul class="topic-tiles">
          @for (topic of group.topics; track topic.slug) {
            <li>
              <a [routerLink]="['/temas', topic.slug]">
                <span class="topic-icon" aria-hidden="true"><app-icon [name]="topic.icon" /></span>
                <span>
                  <strong>{{ topic.title }}</strong>
                  <span>{{ topic.text }}</span>
                </span>
                <app-icon class="go" name="arrow-right" />
              </a>
            </li>
          }
        </ul>
      </section>
    }

    <section aria-labelledby="group-territorio">
      <h2 class="group-title" id="group-territorio">Saberes y territorio</h2>
      <ul class="topic-tiles">
        @for (item of territory; track item.label) {
          <li>
            <a [routerLink]="item.route" [fragment]="item.fragment">
              <span class="topic-icon" aria-hidden="true"><app-icon [name]="item.icon" /></span>
              <span>
                <strong>{{ item.label }}</strong>
                <span>{{ item.text }}</span>
              </span>
              <app-icon class="go" name="arrow-right" />
            </a>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Topics {
  protected readonly groups = TOPIC_GROUPS.map((group) => ({
    ...group,
    topics: TOPICS.filter((topic) => topic.group === group.id),
  }));

  protected readonly territory = [
    { label: 'Saberes e interculturalidad', text: 'Relatos y saberes del territorio.', icon: 'sprout', route: '/comunidad', fragment: 'saberes' },
    { label: 'Humanismo y relatos', text: 'Arte y reflexión sobre la salud.', icon: 'heart', route: '/comunidad', fragment: 'saberes' },
    { label: 'Observatorio y vigilancia', text: 'Salud en Caldas y sus municipios.', icon: 'activity', route: '/comunidad', fragment: 'territorio' },
    { label: 'Huerta Villa Juanita', text: 'Tierra, memoria y saberes compartidos.', icon: 'leaf', route: '/comunidad/villa-juanita', fragment: undefined },
  ];
}
