import { fireMoreInfo } from 'bober-core/actions';
import { BoberBaseCard } from 'bober-core/base-card';
import { CLOCK_MS } from 'bober-core/clock';
import { computeLabel, firstEntityOf, type HaConfigForm, textField } from 'bober-core/editor';
import { formatAgoShort } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import type { HomeAssistant } from 'bober-core/types';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

export interface GalleryImage {
  entity: string;
  label?: string;
}

export interface BoberGalleryConfig {
  type: string;
  title?: string;
  images: GalleryImage[];
  min?: string;
}

/** Every documented top-level option; `test/docs.test.ts` checks the card doc names each. */
export const CONFIG_KEYS = [
  'title',
  'images',
  'min',
] as const satisfies readonly (keyof BoberGalleryConfig)[];

// The default of `T` must be `true`: a key missing from CONFIG_KEYS makes this a type error.
export type ConfigKeysComplete<
  T extends true = [
    Exclude<keyof BoberGalleryConfig, 'type' | (typeof CONFIG_KEYS)[number]>,
  ] extends [never]
    ? true
    : false,
> = T;

/** Grid of `image.*` snapshots with label and age; a tap opens that entity's more-info. */
export class BoberGalleryCard extends BoberBaseCard<BoberGalleryConfig> {
  static getConfigForm(): HaConfigForm {
    return {
      schema: [textField('title'), textField('min')],
      computeLabel,
      computeHelper: (s: { name: string }) =>
        s.name === 'title' ? 'Images are edited in YAML (use the code editor).' : undefined,
    };
  }

  static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entity = firstEntityOf(hass, ['image']) ?? 'image.example';
    return {
      type: 'custom:bober-terminal-gallery',
      title: 'SNAPSHOTS',
      images: [{ entity, label: 'last' }],
    };
  }

  static styles = [
    boberStyles,
    css`
      .gallery {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bober-min, 120px)), 1fr));
        gap: 8px;
      }
      .shot {
        border: 1px solid rgba(0, 255, 156, 0.2);
        border-radius: 4px;
        overflow: hidden;
        cursor: pointer;
        min-width: 0;
      }
      .shot:hover {
        background: rgba(0, 255, 156, 0.05);
      }
      .shot-img {
        position: relative;
        aspect-ratio: 4 / 3;
        background: #000;
        display: grid;
        place-items: center;
      }
      .shot-img img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: saturate(0.85) contrast(1.05);
      }
      .empty {
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .cap {
        display: flex;
        justify-content: space-between;
        gap: 6px;
        padding: 4px 6px;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
    `,
  ];

  /** Picture URLs that failed to load; they show `NO DATA` until the URL changes. */
  private readonly failed = new Set<string>();

  protected validateConfig(config: Partial<BoberGalleryConfig>): void {
    if (!Array.isArray(config.images)) throw new Error('images must be a list');
    // An empty YAML list item (`- `) parses as null.
    const images: (GalleryImage | null)[] = config.images;
    if (images.some((i) => !i?.entity)) throw new Error('each image needs an entity');
  }

  protected watchedEntities(): string[] {
    return this.config.images.map((i) => i.entity);
  }

  protected tickMs(): number {
    return CLOCK_MS;
  }

  getCardSize(): number {
    return 1 + Math.ceil(this.config.images.length / 3) * 2;
  }

  getGridOptions(): { columns: number | 'full'; rows: number | 'auto' } {
    return { columns: 12, rows: 'auto' };
  }

  private renderShot(im: GalleryImage, now: number): TemplateResult {
    const s = this.hass?.states[im.entity];
    const pic = s?.attributes.entity_picture;
    const src = typeof pic === 'string' && pic && !this.failed.has(pic) ? pic : undefined;
    return html`<div class="shot" ${press({ tap: () => fireMoreInfo(this, im.entity) })}>
      <div class="shot-img">
        ${
          src
            ? html`<img
                src=${src}
                loading="lazy"
                alt=""
                @error=${() => {
                  this.failed.add(src);
                  this.requestUpdate();
                }}
              />`
            : nothing
        }
        <span class="d empty" aria-hidden=${src ? 'true' : nothing}>NO DATA</span>
      </div>
      <div class="cap">
        <span class="w ell">${im.label || im.entity}</span
        ><span class="d">${formatAgoShort(s?.state, now)}</span>
      </div>
    </div>`;
  }

  protected renderBody(): TemplateResult {
    const c = this.config;
    const now = Date.now();
    return html`${renderTitle(c.title ?? 'SNAPSHOTS', 'tap to open')}
      <div class="gallery" style="--bober-min: ${c.min ?? '120px'}">
        ${c.images.map((i) => this.renderShot(i, now))}
      </div>`;
  }
}

registerCard(
  {
    type: 'bober-terminal-gallery',
    name: 'Bober Gallery',
    description: 'Grid of snapshot images with age; tap to open',
  },
  BoberGalleryCard,
  DOCS_URL,
);
