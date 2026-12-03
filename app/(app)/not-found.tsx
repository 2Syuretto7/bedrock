import { NotFoundMessage } from "@/components/shell/not-found-message";

/** A page in the app that does not exist, such as an unknown idea: the layout already holds the top bar. */
export default function NotFound() {
  return (
    <div className="flex flex-col justify-center py-16 sm:py-24">
      <NotFoundMessage />
    </div>
  );
}
