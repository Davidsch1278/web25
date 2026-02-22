export default class Tag {
    #id;
    #name;

    static nextId = 100;

    constructor({ id, name }) {
        this.#id = id ?? ++Tag.nextId;
        this.#name = name;
    }

    get id() { return this.#id; }
    get name() { return this.#name; }
    set name(v) { this.#name = v; }

    toJSON() {
        return { id: this.#id, name: this.#name };
    }
}
