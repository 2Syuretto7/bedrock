/** One message between two parties in a sequence diagram, or, from a party to itself, something it does. */
export type Message = {
  from: number;
  to: number;
  text: string;
  /** It never arrives. */
  lost?: boolean;
  /** What it does, said under the diagram once it is shown. */
  note: string;
};
