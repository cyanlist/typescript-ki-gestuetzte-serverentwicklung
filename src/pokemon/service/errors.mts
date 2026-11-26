// oxlint-disable max-classes-per-file
export class NotFoundError extends Error {}

export class PokedexNumberExistsError extends Error {
    constructor(pokedexNumber: number) {
        super(`Pokedex number ${pokedexNumber} already exists.`);
    }
}

export class VersionInvalidError extends Error {
    constructor(version: string) {
        super(`Version ${version} is invalid, expected a quoted number like "0".`);
    }
}

export class VersionOutdatedError extends Error {
    constructor(version: number) {
        super(`Version ${version} is outdated.`);
    }
}
