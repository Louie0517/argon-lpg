declare module "bootstrap/js/dist/carousel" {
  export default class Carousel {
    static getOrCreateInstance(
      element: HTMLElement,
      options?: { interval?: number; pause?: false },
    ): Carousel;

    cycle(): void;
    pause(): void;
    dispose(): void;
    prev(): void;
    next(): void;
    to(index: number): void;
  }
}