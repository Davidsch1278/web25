/**
 * <event-list> Web Component
 * Renders the filterable list of events.
 * Dispatches 'event-selected' custom event when user clicks an event.
 */
class EventList extends HTMLElement {
    connectedCallback() {
        this.innerHTML = '<p class="event-list__empty">Lade Events…</p>';
    }


    render(events, allTags, allUsers) {
        if (events.length === 0) {
            this.innerHTML = '<p class="event-list__empty">Keine Events gefunden.</p>';
            return;
        }

        const tagMap  = new Map(allTags.map(t => [t.id, t]));

        this.innerHTML = events.map(ev => {
            const tagChips = ev.tags.map(tid => {
                const t = tagMap.get(tid);
                return t ? `<span class="chip chip--tag">${t.name}</span>` : '';
            }).join('');

            const statusClass = ev.status === 'planned' ? 'badge--planned' : 'badge--completed';
            const statusLabel = ev.status === 'planned'    ? 'Geplant'       : 'Abgeschlossen';
            const dateFormatted = new Date(ev.date).toLocaleDateString('de-AT', { day: '2-digit', month: 'short', year: 'numeric' });

            return `
            <article class="event-card" data-id="${ev.id}" role="button" tabindex="0">
                <div class="event-card__header">
                    <span class="event-card__date">${dateFormatted} · ${ev.time}</span>
                    <span class="badge ${statusClass}">${statusLabel}</span>
                </div>
                <h3 class="event-card__title">${ev.title}</h3>
                <p class="event-card__location">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    ${ev.location}
                </p>
                <div class="event-card__tags">${tagChips}</div>
                <div class="event-card__footer">
                    <span class="event-card__participants">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                        ${ev.participants.length} Teilnehmer
                    </span>
                </div>
            </article>`;
        }).join('');

        // Click & keyboard handler
        this.querySelectorAll('.event-card').forEach(card => {
            const dispatch = () => this.dispatchEvent(new CustomEvent('event-selected', {
                bubbles: true,
                detail: { eventId: Number(card.dataset.id) }
            }));
            card.addEventListener('click', dispatch);
            card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') dispatch(); });
        });
    }
}

customElements.define('event-list', EventList);