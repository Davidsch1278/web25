import { model } from '../model/model.js';

/**
 * Controller – orchestrates user interactions and model updates.
 * Connects DOM events from views with model operations.
 */

class Controller {
    #currentFilters = { status: '', participantId: null, tagId: null };

    init() {
        document.querySelectorAll('.modal').forEach(m => m.classList.remove('modal--open'));

        model.addEventListener('data-loaded', () => {
            this.#renderList();
            this.#populateFilterParticipants();
            this.#populateFilterTags();
        });

        model.addEventListener('events-changed', () => {
            this.#renderList();
        });

        model.addEventListener('tags-changed', () => {
            this.#renderTagManager();
            this.#populateFilterTags();
        });

        this.#bindListActions();
        this.#bindCreateEventForm();
        this.#bindTagManager();
        this.#bindFilters();
        this.#bindDetailView();
    }

    // ----------------------------------------------------------------
    // List

    #renderList() {
        const list = document.querySelector('event-list');
        if (!list) return;
        const events = model.filterEvents(this.#currentFilters);
        list.render(events, model.tags, model.users);
    }

    #bindListActions() {
        document.addEventListener('event-selected', (e) => {
            this.showDetail(e.detail.eventId);
        });
    }

    // ----------------------------------------------------------------
    // Filters

    #bindFilters() {
        document.getElementById('filter-status').addEventListener('change', (e) => {
            this.#currentFilters.status = e.target.value;
            this.#renderList();
        });
        document.getElementById('filter-participant').addEventListener('change', (e) => {
            this.#currentFilters.participantId = e.target.value ? Number(e.target.value) : null;
            this.#renderList();
        });
        document.getElementById('filter-tag').addEventListener('change', (e) => {
            this.#currentFilters.tagId = e.target.value ? Number(e.target.value) : null;
            this.#renderList();
        });
    }

    #populateFilterParticipants() {
        const sel = document.getElementById('filter-participant');
        for (const u of model.users) {
            const opt = document.createElement('option');
            opt.value = u.id;
            opt.textContent = u.name;
            sel.appendChild(opt);
        }
    }

    #populateFilterTags() {
        const sel = document.getElementById('filter-tag');
        // keep first placeholder option
        while (sel.options.length > 1) sel.remove(1);
        for (const t of model.tags) {
            const opt = document.createElement('option');
            opt.value = t.id;
            opt.textContent = t.name;
            sel.appendChild(opt);
        }
    }

    // ----------------------------------------------------------------
    // Create Event Form

    #bindCreateEventForm() {
        const openBtn = document.getElementById('btn-create-event');
        const modal   = document.getElementById('modal-event');
        const form    = document.getElementById('form-event');
        const cancelBtn = document.getElementById('btn-cancel-event');

        openBtn.addEventListener('click', () => this.openEventModal());
        cancelBtn.addEventListener('click', () => this.closeEventModal());

        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeEventModal();
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.#submitEventForm(form);
        });
    }

    openEventModal(eventId = null) {
        const modal  = document.getElementById('modal-event');
        const form   = document.getElementById('form-event');
        const title  = document.getElementById('modal-event-title');

        // Populate tags checkboxes
        const tagsContainer = document.getElementById('form-tags');
        tagsContainer.innerHTML = '';
        for (const tag of model.tags) {
            const label = document.createElement('label');
            label.className = 'tag-checkbox';
            label.innerHTML = `<input type="checkbox" name="tag" value="${tag.id}"> ${tag.name}`;
            tagsContainer.appendChild(label);
        }

        if (eventId) {
            const ev = model.getEventById(eventId);
            title.textContent = 'Event bearbeiten';
            form.dataset.editId = eventId;
            form.elements['title'].value = ev.title;
            form.elements['date'].value = ev.date;
            form.elements['time'].value = ev.time;
            form.elements['location'].value = ev.location;
            form.elements['description'].value = ev.description;
            form.elements['status'].value = ev.status;
            // Check existing tags
            tagsContainer.querySelectorAll('input[type=checkbox]').forEach(cb => {
                cb.checked = ev.tags.includes(Number(cb.value));
            });
        } else {
            title.textContent = 'Neues Event';
            delete form.dataset.editId;
            form.reset();
        }

        modal.classList.add('modal--open');
    }

    closeEventModal() {
        document.getElementById('modal-event').classList.remove('modal--open');
    }

    #submitEventForm(form) {
        const fd = new FormData(form);
        const selectedTags = [...form.querySelectorAll('input[name=tag]:checked')].map(cb => Number(cb.value));

        const data = {
            title: fd.get('title').trim(),
            date: fd.get('date'),
            time: fd.get('time'),
            location: fd.get('location').trim(),
            description: fd.get('description').trim(),
            status: fd.get('status'),
            tags: selectedTags
        };

        // Basic validation
        if (!data.title || !data.date || !data.time || !data.location) {
            this.#showFormError(form, 'Bitte alle Pflichtfelder ausfüllen.');
            return;
        }

        const editId = form.dataset.editId ? Number(form.dataset.editId) : null;
        if (editId) {
            model.updateEvent(editId, data);
        } else {
            model.addEvent(data);
        }

        this.closeEventModal();
    }

    #showFormError(form, msg) {
        let err = form.querySelector('.form__error');
        if (!err) {
            err = document.createElement('p');
            err.className = 'form__error';
            form.prepend(err);
        }
        err.textContent = msg;
        setTimeout(() => err.remove(), 3000);
    }

    // ----------------------------------------------------------------
    // Detail View

    showDetail(eventId) {
        const detail = document.querySelector('event-detail');
        const ev = model.getEventById(eventId);
        if (!ev) return;
        detail.render(ev, model.tags, model.users);
        document.getElementById('panel-detail').classList.add('panel--open');
    }

    #bindDetailView() {
        document.addEventListener('edit-event', (e) => {
            this.openEventModal(e.detail.eventId);
        });

        document.addEventListener('delete-event', (e) => {
            const { eventId } = e.detail;
            if (confirm('Event wirklich löschen?')) {
                model.deleteEvent(eventId);
                document.getElementById('panel-detail').classList.remove('panel--open');
            }
        });

        document.addEventListener('assign-participant', (e) => {
            const { eventId, userId } = e.detail;
            model.assignParticipant(eventId, userId);
            this.showDetail(eventId);
        });

        document.addEventListener('remove-participant', (e) => {
            const { eventId, userId } = e.detail;
            model.removeParticipant(eventId, userId);
            this.showDetail(eventId);
        });

        document.getElementById('btn-close-detail').addEventListener('click', () => {
            document.getElementById('panel-detail').classList.remove('panel--open');
        });
    }

    // ----------------------------------------------------------------
    // Tag Manager

    #bindTagManager() {
        const openBtn  = document.getElementById('btn-manage-tags');
        const modal    = document.getElementById('modal-tags');
        const closeBtn = document.getElementById('btn-close-tags');
        const form     = document.getElementById('form-new-tag');

        openBtn.addEventListener('click', () => {
            this.#renderTagManager();
            modal.classList.add('modal--open');
        });

        closeBtn.addEventListener('click', () => modal.classList.remove('modal--open'));
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('modal--open'); });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input');
            const name = input.value.trim();
            if (name) {
                model.addTag(name);
                input.value = '';
                this.#renderTagManager();
            }
        });
    }

    #renderTagManager() {
        const list = document.getElementById('tag-list');
        list.innerHTML = '';
        for (const tag of model.tags) {
            const inUse = model.events.some(e => e.tags.includes(tag.id));
            const li = document.createElement('li');
            li.className = 'tag-item';
            li.innerHTML = `
                <span class="tag-item__name">${tag.name}</span>
                <button class="tag-item__delete btn btn--icon ${inUse ? 'btn--disabled' : ''}"
                        data-id="${tag.id}" ${inUse ? 'title="Tag wird noch verwendet" disabled' : ''}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>`;
            list.appendChild(li);
        }

        list.addEventListener('click', (e) => {
            const btn = e.target.closest('.tag-item__delete:not([disabled])');
            if (!btn) return;
            if (confirm('Tag wirklich löschen?')) {
                model.deleteTag(Number(btn.dataset.id));
                this.#renderTagManager();
            }
        });
    }
}

export const controller = new Controller();