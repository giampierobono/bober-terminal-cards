import { GalleryCardLogic, type GalleryImage } from 'bober-core/cards/gallery';
import { formatAgoShort } from 'bober-core/format';
import { press } from 'bober-core/press';
import { registerCard } from 'bober-core/register';
import { css, html, nothing, type TemplateResult } from 'lit';

import { DOCS_URL } from '../shared/docs';
import { renderTitle } from '../shared/panel';
import { boberStyles } from '../shared/styles';

// Only for the docs test's glob; Task 8 points that test at bober-core and drops this.
export { CONFIG_KEYS } from 'bober-core/cards/gallery';

/** Grid of `image.*` snapshots with label and age; a tap opens that entity's more-info. */
export class BoberGalleryCard extends GalleryCardLogic {
  static cardType = 'bober-terminal-gallery';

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

  private renderShot(im: GalleryImage, now: number): TemplateResult {
    const { src, label, updated } = this.shotModel(im);
    return html`<div class="shot" ${press({ tap: () => this.openImage(im) })}>
      <div class="shot-img">
        ${
          src
            ? html`<img
                src=${src}
                loading="lazy"
                alt=""
                @error=${() => {
                  this.pictureFailed(src);
                }}
              />`
            : nothing
        }
        <span class="d empty" aria-hidden=${src ? 'true' : nothing}>NO DATA</span>
      </div>
      <div class="cap">
        <span class="w ell">${label}</span><span class="d">${formatAgoShort(updated, now)}</span>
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
    type: BoberGalleryCard.cardType,
    name: 'Bober Gallery',
    description: 'Grid of snapshot images with age; tap to open',
  },
  BoberGalleryCard,
  DOCS_URL,
);
