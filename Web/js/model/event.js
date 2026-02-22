export default class Event {
    #id;
    #title;
    #date;
    #time;
    #location;
    #description;
    #status;
    #tags;
    #participants;

    static nextId = 100;

    constructor({ id, title, date, time, location, description, status = 'planned', tags = [], participants = [] }) {
        this.#id = id ?? ++Event.nextId;
        this.#title = title;
        this.#date = date;
        this.#time = time;
        this.#location = location;
        this.#description = description;
        this.#status = status;
        this.#tags = [...tags];
        this.#participants = [...participants];
    }

    get id() { return this.#id; }
    get title() { return this.#title; }
    get date() { return this.#date; }
    get time() { return this.#time; }
    get location() { return this.#location; }
    get description() { return this.#description; }
    get status() { return this.#status; }
    get tags() { return [...this.#tags]; }
    get participants() { return [...this.#participants]; }

    set title(v) { this.#title = v; }
    set date(v) { this.#date = v; }
    set time(v) { this.#time = v; }
    set location(v) { this.#location = v; }
    set description(v) { this.#description = v; }
    set status(v) { this.#status = v; }
    set tags(v) { this.#tags = [...v]; }
    set participants(v) { this.#participants = [...v]; }

    addParticipant(userId) {
        if (!this.#participants.includes(userId)) {
            this.#participants.push(userId);
        }
    }

    removeParticipant(userId) {
        this.#participants = this.#participants.filter(id => id !== userId);
    }

    hasParticipant(userId) {
        return this.#participants.includes(userId);
    }

    addTag(tagId) {
        if (!this.#tags.includes(tagId)) {
            this.#tags.push(tagId);
        }
    }

    removeTag(tagId) {
        this.#tags = this.#tags.filter(id => id !== tagId);
    }

    toJSON() {
        return {
            id: this.#id,
            title: this.#title,
            date: this.#date,
            time: this.#time,
            location: this.#location,
            description: this.#description,
            status: this.#status,
            tags: this.#tags,
            participants: this.#participants
        };
    }
}