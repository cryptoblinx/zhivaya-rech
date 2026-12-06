// The story count without loading the stories themselves (they live in the lazily loaded reader chunk).
export const STORY_COUNT = Object.keys(import.meta.glob("./reader/*.json")).length;
