declare global {
  namespace App {
    interface PageState {
      /** One-time confirmation shown after a request is submitted or saved. */
      notice?: string;
    }
  }
}

export {};
