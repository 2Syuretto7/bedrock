import { NotFoundMessage } from "@/components/shell/not-found-message";

/** A capstone that does not exist, or is not open yet: the layout already holds the top bar. */
export default function NotFound() {
  return (
    <div className="flex flex-col justify-center py-16 sm:py-24">
      <NotFoundMessage />
    </div>
  );
}
