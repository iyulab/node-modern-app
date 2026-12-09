import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { enumeratedValues } from "@iyulab/components/dist/utilities/enumerated.js";

import { StyledElement } from '../internals/StyledElement.js';
// A list is nothing without its entries — importing the list registers the entry element too.
import './TimelineItem.js';
import type { TimelineItem, TimelineTimePosition } from './TimelineItem.js';
import { styles } from './Timeline.styles.js';

type TimelineParts = 'host' | 'list';

/**
 * A status or activity history — "what happened, and when" on a detail screen (order, ticket,
 * approval). An ordered list of {@link TimelineItem}s, each a marker on a rail, a heading, a time
 * and an optional body.
 *
 * ```html
 * <u-timeline>
 *   <u-timeline-item heading="Paid" datetime="2026-10-06T09:30" color="success" icon="check">
 *     Bank transfer received.
 *   </u-timeline-item>
 *   <u-timeline-item heading="Ordered" datetime="2026-10-05T14:02"></u-timeline-item>
 * </u-timeline>
 * ```
 *
 * `time-position="start"` stands the times in a column of their own before the rail — a dated log
 * read down its dates (a custody trail, an audit history).
 *
 * The items are shown in DOM order — put the newest first or last as your screen reads. The host is
 * a list and each item a list item, so assistive technology announces how many entries there are.
 */
@customElement('u-timeline')
export class Timeline extends StyledElement<TimelineParts> {
  static override enumerated = {
    ...super.enumerated,
    timePosition: enumeratedValues<TimelineTimePosition>()(['inline', 'start']),
  };

  static styles = [super.styles, styles];

  /** Where each entry's time stands: beside its heading (`inline`), or in a column before the rail (`start`). */
  @property({ type: String, reflect: true, attribute: 'time-position' }) timePosition: TimelineTimePosition = 'inline';

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('timePosition')) this.tellEntries();
  }

  /** The entries lay themselves out, so the list hands each one where its time goes. */
  private tellEntries = () => {
    for (const el of this.children) if (el.localName === 'u-timeline-item') (el as TimelineItem).timePosition = this.timePosition;
  };

  render() {
    return html`<div class="list" part="list"><slot @slotchange=${this.tellEntries}></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'u-timeline': Timeline;
  }
}
