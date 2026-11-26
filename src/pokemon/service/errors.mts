// oxlint-disable max-classes-per-file
export class NotFoundError extends Error {}

export class PokedexNumberExistsError extends Error {
    constructor(pokedexNumber: number) {
        super(`Pokedex number ${pokedexNumber} already exists.`);
    }
}
