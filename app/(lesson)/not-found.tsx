import { Frame } from "@/components/shell/frame";
import { NotFoundMessage } from "@/components/shell/not-found-message";

/** A lesson that does not exist: the layout already holds the top bar. */
export default function NotFound() {
  return (
    <Frame className="flex flex-1 flex-col justify-center overflow-y-auto py-16 sm:py-24">
      <NotFoundMessage />
    </Frame>
  );
}
