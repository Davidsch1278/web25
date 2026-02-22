import Event from './event.js';
import Tag from './tag.js';
import User from './user.js';

/**
 * EventBuddyModel – central data store.
 * Extends EventTarget so views can subscribe to changes.
 */

class EventBuddyModel extends EventTarget {
    #events;
    #tags;
    #users;

    constructor() {
        super();
        this.#events = new Map();
        this.#tags = new Map();
        this.#users = new Map();
        this.#loadFromJSON();
    }

    // ----------------------------------------------------------------
    // Getters

    get events() { return [...this.#events.values()]; }
    get tags()   { return [...this.#tags.values()]; }
    get users()  { return [...this.#users.values()]; }

    getEventById(id)  { return this.#events.get(id); }
    getTagById(id)    { return this.#tags.get(id); }
    getUserById(id)   { return this.#users.get(id); }

    // ----------------------------------------------------------------
    // Event CRUD

    addEvent(data) {
        const ev = new Event(data);
        this.#events.set(ev.id, ev);
        this.#dispatch('events-changed', { action: 'add', event: ev });
        return ev;
    }

    updateEvent(id, data) {
        const ev = this.#events.get(id);
        if (!ev) return;
        Object.assign(ev, data); // uses setters
        if (data.title       !== undefined) ev.title       = data.title;
        if (data.date        !== undefined) ev.date        = data.date;
        if (data.time        !== undefined) ev.time        = data.time;
        if (data.location    !== undefined) ev.location    = data.location;
        if (data.description !== undefined) ev.description = data.description;
        if (data.status      !== undefined) ev.status      = data.status;
        if (data.tags        !== undefined) ev.tags        = data.tags;
        if (data.participants !== undefined) ev.participants = data.participants;
        this.#dispatch('events-changed', { action: 'update', event: ev });
        return ev;
    }

    deleteEvent(id) {
        const ev = this.#events.get(id);
        if (!ev) return false;
        this.#events.delete(id);
        this.#dispatch('events-changed', { action: 'delete', eventId: id });
        return true;
    }

    // ----------------------------------------------------------------
    // Tag CRUD

    addTag(name) {
        const tag = new Tag({ name });
        this.#tags.set(tag.id, tag);
        this.#dispatch('tags-changed', { action: 'add', tag });
        return tag;
    }

    deleteTag(id) {
        // Only delete if no event uses this tag
        const inUse = this.events.some(e => e.tags.includes(id));
        if (inUse) return false;
        this.#tags.delete(id);
        this.#dispatch('tags-changed', { action: 'delete', tagId: id });
        return true;
    }

    // ----------------------------------------------------------------
    // Participant assignment

    assignParticipant(eventId, userId) {
        const ev = this.getEventById(eventId);
        if (!ev) return;
        ev.addParticipant(userId);
        this.#dispatch('events-changed', { action: 'update', event: ev });
    }

    removeParticipant(eventId, userId) {
        const ev = this.getEventById(eventId);
        if (!ev) return;
        ev.removeParticipant(userId);
        this.#dispatch('events-changed', { action: 'update', event: ev });
    }

    // ----------------------------------------------------------------
    // Filtering

    filterEvents({ status, participantId, tagId } = {}) {
        return this.events.filter(ev => {
            if (status && ev.status !== status) return false;
            if (participantId && !ev.hasParticipant(participantId)) return false;
            if (tagId && !ev.tags.includes(tagId)) return false;
            return true;
        });
    }

    // ----------------------------------------------------------------
    // Private helpers

    #dispatch(name, detail) {
        this.dispatchEvent(new CustomEvent(name, { detail }));
    }

    #loadFromJSON() {
        fetch('/json/data.json')
            .then(r => r.json())
            .then(data => {
                for (const u of data.users)  this.#users.set(u.id, new User(u));
                for (const t of data.tags)   this.#tags.set(t.id, new Tag(t));
                for (const e of data.events) this.#events.set(e.id, new Event(e));
                this.#dispatch('data-loaded', {});
            });
    }
}

export const model = new EventBuddyModel();