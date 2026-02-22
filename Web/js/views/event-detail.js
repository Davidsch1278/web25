/**
 * <event-detail> Web Component
 * Shows full event details, participant management, edit/delete actions.
 * Dispatches: 'edit-event', 'delete-event', 'assign-participant', 'remove-participant'
 */
class EventDetail extends HTMLElement {
    #eventId = null;

    connectedCallback() {
        this.innerHTML = '<p class="detail__placeholder">Wähle ein Event aus der Liste.</p>';
    }

    render(event, allTags, allUsers) {
        this.#eventId = event.id;

        const tagMap   = new Map(allTags.map(t => [t.id, t]));
        const userMap  = new Map(allUsers.map(u => [u.id, u]));

        const tagChips = event.tags.map(tid => {
            const t = tagMap.get(tid);
            return t ? `<span class="chip chip--tag">${t.name}</span>` : '';
        }).join('');

        const participantItems = event.participants.map(uid => {
            const u = userMap.get(uid);
            if (!u) return '';
            return `<li class="participant-item">
                <span class="avatar">${u.avatar}</span>
                <span class="participant-item__name">${u.name}</span>
                <span class="participant-item__email">${u.email}</span>
                <button class="btn btn--icon btn--danger" data-action="remove-participant" data-user-id="${u.id}" title="Entfernen">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>
            </li>`;
        }).join('');

        // Users NOT yet in event
        const nonParticipants = allUsers.filter(u => !event.hasParticipant(u.id));
        const addOptions = nonParticipants.map(u =>
            `<option value="${u.id}">${u.name}</option>`
        ).join('');

        const statusLabel = event.status === 'planned' ? 'Geplant' : 'Abgeschlossen';
        const statusClass = event.status === 'planned' ? 'badge--planned' : 'badge--completed';
        const dateFormatted = new Date(event.date).toLocaleDateString('de-AT', { day: '2-digit', month: 'long', year: 'numeric' });

        this.innerHTML = `
        <div class="detail">
            <div class="detail__actions">
                <button class="btn btn--secondary" data-action="edit">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Bearbeiten
                </button>
                <button class="btn btn--danger" data-action="delete">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                    Löschen
                </button>
            </div>

            <div class="detail__meta">
                <span class="badge ${statusClass}">${statusLabel}</span>
            </div>

            <h2 class="detail__title">${event.title}</h2>

            <div class="detail__info-grid">
                <div class="detail__info-item">
                    <span class="detail__label">Datum</span>
                    <span>${dateFormatted}</span>
                </div>
                <div class="detail__info-item">
                    <span class="detail__label">Uhrzeit</span>
                    <span>${event.time} Uhr</span>
                </div>
                <div class="detail__info-item detail__info-item--wide">
                    <span class="detail__label">Ort</span>
                    <span>${event.location}</span>
                </div>
            </div>

            <p class="detail__description">${event.description || '–'}</p>

            <div class="detail__tags">
                <span class="detail__label">Tags</span>
                <div class="detail__tag-chips">${tagChips || '<span class="muted">Keine Tags</span>'}</div>
            </div>

            <section class="detail__participants">
                <h4 class="detail__section-title">Teilnehmer (${event.participants.length})</h4>
                <ul class="participant-list">${participantItems || '<li class="muted">Noch keine Teilnehmer</li>'}</ul>

                ${nonParticipants.length > 0 ? `
                <div class="participant-add">
                    <select class="form__select" id="select-participant">
                        <option value="">Teilnehmer hinzufügen…</option>
                        ${addOptions}
                    </select>
                    <button class="btn btn--primary" data-action="add-participant">Hinzufügen</button>
                </div>` : ''}
            </section>
        </div>`;

        this.#bindActions(event.id);
    }

    #bindActions(eventId) {
        this.querySelector('[data-action="edit"]')?.addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('edit-event', { bubbles: true, detail: { eventId } }));
        });

        this.querySelector('[data-action="delete"]')?.addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('delete-event', { bubbles: true, detail: { eventId } }));
        });

        this.querySelectorAll('[data-action="remove-participant"]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('remove-participant', {
                    bubbles: true,
                    detail: { eventId, userId: Number(btn.dataset.userId) }
                }));
            });
        });

        this.querySelector('[data-action="add-participant"]')?.addEventListener('click', () => {
            const sel = this.querySelector('#select-participant');
            if (!sel.value) return;
            this.dispatchEvent(new CustomEvent('assign-participant', {
                bubbles: true,
                detail: { eventId, userId: Number(sel.value) }
            }));
        });
    }
}

customElements.define('event-detail', EventDetail);